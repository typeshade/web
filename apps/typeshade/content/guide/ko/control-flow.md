---
id: control-flow
source: d4aec242179eabea1ccfc76da5d6ae67ebe07c480534bb0e2b1be11a12694008
sourceLine: 828
rules: 7.5 bQCl2VSVww-C2ENb0XqHsayO8FCLSz3RfvCaspmqyK0=
---

제어 흐름은 셰이더 본문의 분기, 반복, 디스패치를 결정합니다. 문(statement)은 실행할 작업을 정하고, 표현식은 사용할 값을 정합니다. 모든 형태는 TypeScript 문법을 따르며, 대응하는 WGSL과 GLSL 문장으로 생성됩니다.

### if, else if, else

`if`의 조건은 `bool`이어야 합니다. 다른 값을 참이나 거짓으로 취급하는 truthiness는 지원하지 않습니다. 숫자를 조건으로 사용한 `if (n)`은 거부되며, `if (n != 0)`처럼 비교식을 사용해야 합니다.

```ts
if (idx == 1) {
  pos = vec2(3., -1.);
} else if (idx == 2) {
  pos = vec2(-1., 3.);
} else {
  pos = vec2(-1., -1.);
}
```

`!`는 논리 부정입니다. 그래서 거짓인 경우를 거르는 가드는 `if (!hit)`로 씁니다.

### for와 while

`for`의 의미는 TypeScript와 같습니다. 정수 카운터와 상수 증감이 있고 종료 조건이 본문이 쓰지 않는 한계값과 카운터를 비교하면, 컴파일러는 그 반복문을 횟수를 세는 반복문으로 기록합니다. 한계값은 유니폼, 매개변수, 스토리지 배열의 `.length`처럼 실행 중에 정해지는 값일 수도 있습니다. 그 밖의 `for`는 `while`처럼 열린 반복입니다.

```ts
let acc = 0.;
for (let i: u32 = 0; i < 64; i++) {
  acc += f32(i);
}
```

시작값이 음수가 아닌 리터럴이고 한계값이 `u32`이면 카운터에 타입을 붙이지 않아도 됩니다. 정수로 적은 다른 시작값이면 카운터는 `i32`입니다. 시작값이 float이거나 `i32`, `u32`, `f32`, `f64` 타입을 밝히면(`1.0`, `f32(3)`, `u32(3)`) 카운터는 그 타입이 됩니다. 시작값, 한계값, 증감이 모두 상수일 때 정수 카운터를 한계값에서 멀어지게 하는 증감은 반복이 끝나지 않으므로 `TS8007`로 거부됩니다. 본문이 반복을 빠져나가지도 카운터에 쓰지도 않는 상황에서 한계값에 끝내 도달하지 못하는 `f32`나 `f64` 증감도 거부됩니다(검사하지 않는 반복 머리는 언어 설계 문서의 부록 B에 있습니다). `while (cond)`는 카운터가 없는 열린 반복입니다.
타입을 붙이지 않은 카운터는 부동소수점 산술에서 변환이 필요 없습니다. `let i = 0`이면 `acc += i * 0.5`는
`i`를 `f32(i)`로 읽습니다. 위처럼 타입을 붙인 카운터는 변환을 직접 씁니다.

```ts
let n: u32 = start;
let steps: u32 = 0;
while (n != 1) {
  n = select(n / 2, 3 * n + 1, (n & 1) == 1);
  steps++;
}
```

컴파일러가 받는 모든 반복 머리와, 나머지를 거부하는 이유는 `docs/use-typeshade-surface.md` §17에
있습니다.

### break, continue, discard

`break`는 가장 가까운 반복문이나 현재 switch case를 종료합니다. `continue`는 가장 가까운 반복문의 다음 회차로 이동합니다. `discard`는 색상이나 깊이를 쓰지 않고 현재 프래그먼트 인보케이션을 종료하며, 프래그먼트 스테이지에서 사용합니다.

```ts
"use typeshade";

declare const dists: storage<array<f32>>;

@fragment
export function fs(alpha: location<0, f32>, count: location<1, u32, { interpolate: "flat" }>): vec4 {
  let nearest = 1e10;
  for (let i: u32 = 0; i < count; i++) {
    const d = dists[i];
    if (d < 0.) {
      continue; // no distance recorded, next iteration
    }
    if (d < 0.001) {
      break; // close enough, leave the loop
    }
    nearest = min(nearest, d);
  }
  if (alpha < 0.01) {
    discard;
  }
  return vec4(nearest, 0., 0., alpha);
}
```

`discard`는 프래그먼트 진입점과 그 헬퍼에서 사용할 수 있습니다. 단, 버텍스나 컴퓨트 진입점에서 해당 헬퍼에 도달해서는 안 됩니다. 컴파일러는 호출 그래프 전체를 검사하며, 거부 시 헬퍼와 진입점 이름을 함께 보고합니다.

### switch

`switch`는 정수 판별값(scrutinee)에 따라 실행할 분기를 정합니다. 판별값은 `i32`나 `u32`여야 합니다. 각 `case` 라벨은 상수이고, `default`는 나머지 경우를 처리하는 선택적 분기입니다. 두 타깃 모두 실제 `switch`로 하향 변환합니다.

```ts
let radiusPx = rawRadius;
switch (sizeMode) {
  case 1:
    radiusPx = rawRadius / viewport.z;
    break;
  case 2:
    radiusPx = rawRadius * dpr;
    break;
  default:
    break;
}
```

case는 `break`나 `return`으로 끝납니다. WGSL에는 다음 case로 이어지는 실행(fall-through)이
없습니다. 그래서 다음 case로 넘어가는 case는 고치는 방법과 함께 거부됩니다.

### 값 고르기

삼항 연산자 `c ? a : b`는 조건에 따라 값을 선택합니다. WGSL의 `select`와 같이 양쪽 분기를 모두 계산한 뒤 하나를 선택하므로, 양쪽 모두 계산 비용이 작은 경우에 적합합니다.

```ts
const dir = segLen < 1e-6 ? vec2(1., 0.) : segVec / segLen;
```

분기의 계산 비용이 크거나 연속된 조건으로 여러 값 중 하나를 고르는 경우에는 변수를 선언하고 `if` 체인에서 대입합니다. 이때 GPU는 선택된 분기만 실행합니다.

```ts
let clip: vec4;
if (projParams.x < 0.5) {
  clip = mvp * vec4(rel2d, 0., 1.);
} else if (projParams.x < 6.5) {
  clip = mvp * vec4(relG, 0., 1.);
} else {
  clip = mvp * vec4(ecefRtc, 1.);
}
```

### reduce로 반복 접기

누산기(accumulator)는 반복의 다음 회차로 전달하는 값입니다. 배열의 `reduce`는 이 값을 전달하며, `xs.reduce(f, init)`은 TypeScript와 같이 `init`에서 시작해 왼쪽부터 `acc = f(acc, value, index)`를 실행합니다.

```ts
"use typeshade";

export function nearestOf(p: vec2, pts: array<vec2, 8>): f32 {
  return pts.reduce((acc, q) => min(acc, length(p - q)), 1e10);
}
```

이 호출은 반복문과 그 반복이 갱신하는 변수를 생성합니다. `let`과 `for`와 대입을 직접 쓴 것과
같은 코드입니다. `map`, `forEach`, `some`, `every`도 쓸 수 있고, `map`을 뺀 나머지는 런타임
크기 스토리지 배열에서도 동작합니다(`docs/use-typeshade-surface.md` §63).

### enum으로 디스패치하기

숫자 `enum`은 이름 붙은 정수 상수의 집합을 선언합니다. 각 멤버는 모듈 상수이므로 `case` 라벨에
쓸 수 있습니다.

```ts
"use typeshade";

enum Kind {
  Line,
  Fill,
  Stroke,
}

export function colorOf(kind: i32, line: vec4, fill: vec4, stroke: vec4): vec4 {
  switch (kind) {
    case Kind.Line:
      return line;
    case Kind.Fill:
      return fill;
    default:
      return stroke;
  }
}
```

`Kind.Fill`은 상수 `1`을 읽고, enum 이름을 타입으로 쓰면 `i32`입니다. enum이 선언하지 않은
멤버를 읽으면 그 자리에서 오류가 납니다. 문자열 멤버는 담을 GPU 타입이 없으므로 거부됩니다.

### 조기 반환

분기나 반복 안의 `return`은 TypeScript에서처럼 함수를 빠져나갑니다.

```ts
"use typeshade";

export function sign01(winding: i32, minDist: f32): f32 {
  if (winding != 0) {
    return 1. - minDist;
  }
  return 1. + minDist;
}
```

값을 돌려주는 함수는 모든 경로에서 값을 돌려줘야 합니다. 값을 돌려주는 함수의 끝에 반환 없이
도달하는 경로가 있으면 컴파일 오류가 납니다.
