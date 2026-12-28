---
id: conditional-programs
source: 0fff1bcf4f1fae2b331847ef19cfbfe9c9fa119090defb46f9fe8478503a556b
sourceLine: 2357
rules: 11.8 j5xHEMPfl09u3W5EswgDFa-F9ZTdPY1d1pUCYwZmj30=, 12.3 zj4pTpOCEs4q-ElHTn8keFsKxccapOT1Jo6dePmGTBo=
---

이 페이지는 프로그램 구조가 다른 변형, 상수만 다른 변형, 호스트가 선택하는 변형을 구분하고, 변형별 캐시 키를 구성하는 방법을 설명합니다.

고도 데이터 유무나 3D·평면 구분에 따라 셰이더가 달라지는 경우, GLSL 코드베이스는 `#define`과 `#ifdef` 분기를 사용합니다. 이 패키지에는 전처리기가 없습니다. 프로그램은 진입 파일과 가져오는 파일로 구성되므로, 변형은 컴파일할 파일을 선택해 결정합니다. 공통 코드는 각 변형이 가져오는 파일에 둡니다. 생성된 프로그램에는 선택한 변형의 코드만 포함되며, 이를 선택하는 디스패치 체인은 추가되지 않습니다.

"프로그램이 달라진다"는 말에는 네 가지 질문이 숨어 있고, 질문마다 답이 다릅니다. 프로그램의 구조가 다른 경우, 출력만 다른 경우, 값 하나만 다른 경우, 선택이 호스트의 몫인 경우입니다. 디바이스에 있을 수도 없을 수도 있는 기능은 다섯 번째 질문이며, [기능과 확장](/guide/authoring/capabilities-extensions/)이 그 답을 다룹니다.

### 변형마다 파일 하나

특수화는 선택의 조합 하나에 프로그램 하나를 만드는 일입니다. 변형마다 진입 파일을 하나씩 쓰고,
공유하는 부분은 각 파일이 가져오는 파일에 둡니다.

```ts
// terrain.shade.ts
"use typeshade";

export function shadeHeight(h: f32): vec4 {
  return vec4(h, h * 0.5, 0., 1.);
}

// terrain-flat.shade.ts
"use typeshade";

import { shadeHeight } from "./terrain.shade.ts";

@fragment
export function fs(uv: location<0, vec2>): vec4 {
  return shadeHeight(0.);
}

// terrain-dem.shade.ts
"use typeshade";

import { shadeHeight } from "./terrain.shade.ts";

declare const dem: texture_2d<f32>;
declare const demSampler: sampler;

@fragment
export function fs(uv: location<0, vec2>): vec4 {
  return shadeHeight(textureSample(dem, demSampler, uv).x);
}
```

파일은 호스트가 고릅니다.

```ts
import { compile } from 'typeshade'

// read: the readDocument of "A shader module that imports another"
const buildTerrain = (hasElevation: boolean) => {
  const fileName = hasElevation ? 'terrain-dem.shade.ts' : 'terrain-flat.shade.ts'
  return compile(read(fileName)!, { fileName, readDocument: read })
}
```

이 방식에서는 프로그램 구조에 따라 바인딩도 달라지며, 이것이 전처리기보다 이 방식을 택할 이유입니다. 평면 변형은 고도 텍스처를 선언하지 않으므로 `reflect()`나 바인드 그룹 레이아웃에 해당 텍스처가 없고, 호스트도 리소스를 만들지 않습니다. `const` 플래그와 일반 `if`를 사용하면 이 결과를 얻을 수 없습니다. 분기는 작성한 형태로 생성되고 텍스처 선언은 모듈에 남으므로, 비활성화한 기능도 바인딩 슬롯을 차지합니다.

드로 시점이 되어야 정할 수 있는 선택도 있습니다. 이런 선택은 유니폼에 따른 런타임 분기로 남기고,
GPU가 계산합니다. 특수화는 빌드할 때 이미 아는 선택에 씁니다.

### 본문 하나, 서로 다른 출력

두 패스가 같은 표면을 서로 다른 렌더 타깃에 그릴 수 있습니다. 색상 패스는 색상을 쓰고, 피킹 패스는 색상과 id를 씁니다. 진입점의 출력은 반환 타입이며, `override`로는 타입을 바꿀 수 없습니다. 한 파일에 본문을 함수로 한 번 작성하고, 출력 조합마다 진입점을 하나씩 작성합니다.

```ts
"use typeshade";

class Scene {
  tint: vec4;
}

declare const scene: uniform<Scene>;
declare const ids: texture_2d<u32>;

export class Varyings {
  position: builtin<"position">;
  uv: location<0, vec2>;
}

export class Picked {
  color: location<0, vec4>;
  id: location<1, u32>;
}

@vertex
export function vs(i: builtin<"vertex_index">): Varyings {
  const uv = vec2(f32((i << 1) & 2), f32(i & 2));
  return { position: vec4(uv * 2. - 1., 0., 1.), uv };
}

function shade(v: Varyings): vec4 {
  if (length(v.uv - 0.5) > 0.5) {
    discard;
  }
  return vec4(v.uv, 0., 1.) * scene.tint;
}

@fragment
export function color(v: Varyings): vec4 {
  return shade(v);
}

@fragment
export function pick(v: Varyings): Picked {
  const id = textureLoad(ids, vec2u(0), 0).x;
  return { color: shade(v), id };
}
```

`shade`를 바꾸면 `discard`를 포함해 두 패스 모두에 반영됩니다.

프로그램 런타임은 WebGPU와 WebGL2에서 파이프라인을 만들 때 진입점을 고릅니다. Vite 플러그인으로 가져온 모듈의 default 내보내기가 그 모듈의 프로그램입니다.

```ts
import { createDevice } from 'typeshade/runtime'
import scene from './scene.shade.ts'

const program = (await createDevice()).load(scene)
const color = await program.render({ vertex: 'vs', fragment: 'color', targets: ['rgba8unorm'] })
const pick = await program.render({
  vertex: 'vs',
  fragment: 'pick',
  targets: ['rgba8unorm', 'r32uint'],
})
```

WebGPU 파이프라인을 직접 만드는 호스트는 WGSL 텍스트 하나를 컴파일하고 파이프라인에 진입점 이름을 지정합니다. WebGL2용으로는 진입점 이름으로 각 프로그램을 생성하며, 그 프로그램의 오버라이드 값을 함께 전달합니다.

```ts
import { compile, emitGlslStages, packModule } from 'typeshade'

const { module } = compile(source)
const color = emitGlslStages(module, { fragmentEntry: 'color' })
const pick = emitGlslStages(module, { fragmentEntry: 'pick' })

// With `declare const quality: override<f32>` in the file:
const fine = emitGlslStages(module, { fragmentEntry: 'color', overrideValues: { quality: 2 } })

packModule(module).entries // each entry with the `bindings` that it reaches
```

- 각 GLSL 프로그램은 진입점이 닿는 것만 선언하므로 `color.fragment`는 `ids`를 선언하지 않습니다. WGSL 텍스트에는 두 진입점과 모든 바인딩이 들어 있습니다. 진입점에 필요한 바인딩은 `packModule(module).entries`가 알려 줍니다.
- 파일에 버텍스 진입점이 없어도 됩니다. 이때 `vertex`에는 `main()`이 없으므로 컴파일하지 마십시오. 호스트의 버텍스 셰이더가 프래그먼트의 입력을 이름으로 씁니다. 여기서는 `out vec2 uv`입니다.
- 이 파일에서 `compile(source).glsl`은 `undefined`이며, `compile()`은 두 진입점의 이름을 담은 `TS8015` 경고를 냅니다. GLSL ES 3.00 셰이더에는 `main()`이 하나뿐이므로 컴파일러가 진입점을 대신 고르지 않습니다. `typeshade check`는 이 경고를 다시 내지 않고 각 진입점의 GLSL을 씁니다. GLSL이 없는 진입점과, 파일의 버텍스 진입점과 함께 쓸 때 GLSL이 거부되는 프래그먼트 진입점에 대해서만 경고합니다.

### override로 다른 값 하나

모든 변형이 상수 하나만 다른 같은 프로그램을 생성한다면, 파일별 특수화는 파이프라인 수만 늘립니다. 이런 경우 `override<T>`로 모듈 범위의 특수화 상수를 선언합니다. 이 값을 읽는 곳은 모든 패스에서 기호로 유지되며, 호스트가 파이프라인 생성 시 값을 고정합니다.

```ts
"use typeshade";

const quality: override<f32> = 1.;

export function shade(base: f32): f32 {
  let acc = base;
  if (quality > 1.) {
    acc = acc * 2. + 0.5;
  }
  return acc;
}

@fragment
export function fs(v: location<0, f32>): vec4 {
  return vec4(shade(v), 0., 0., 1.);
}
```

WGSL은 `override quality: f32 = 1.0;`을 생성하고, 호스트는 파이프라인의 `constants`로 값을
고정합니다. GLSL ES 3.00에는 드라이버에서 이에 대응하는 기능이 없으므로 백엔드는
기본값을 사용하는 `#define`을 생성합니다. 프로그램 런타임은 `render({ constants })`나
`compute(entry, { constants })`로 값을 고정합니다. 가져온 컴퓨트 진입점은 세 번째 인자로
같은 레코드를 받습니다. GLSL을 직접 생성하는 호스트는
`emitGlslModule(m, 'fragment', { overrideValues: { quality: 2 } })`로 값을 지정합니다.
이 경로들은 선언된 상수 목록을 `reflect().overrides`에서 읽습니다. WebGL2 tier의 컴퓨트 패스 프로그램은
오버라이드 값이 바뀌어도 기본 워크그룹 모양과 배열 길이를 유지합니다. 오버라이드로 이를 고르는 것은 WebGL2 tier에서 아직 지원하지 않습니다(규칙 11.8).

최적화 단계는 이 값을 알 수 없으므로 위의 분기를 제거하지 않습니다. 이후 드라이버가 파이프라인 변형별로 분기를 제거하는 전형적인 우버셰이더 방식입니다. 두 변형의 명령어 열이 같고 리터럴만 다르면 override를 사용합니다. 생성되는 코드가 다르면 파일을 나눕니다.

### 호스트가 정하는 축

축은 프로그램 변형의 기준과 가능한 값의 목록입니다. 축으로 이루어진 공간의 점 하나가 변형 하나에 해당합니다. 외부 상태에 따라 호스트가 실행 시점에 변형을 선택한다면, 가능한 조합의 행렬을 작성합니다. `variantFamily`는 축, 각 점의 모듈을 만드는 함수, 키 생성 방법을 받아 모든 조합을 빌드합니다.

```ts
import { compile, variantFamily } from 'typeshade'

const family = variantFamily({
  axes: { elevation: ['flat', 'dem'] },
  build: ({ elevation }) => {
    const fileName = `terrain-${elevation}.shade.ts`
    return compile(read(fileName)!, { fileName, readDocument: read }).module
  },
  key: ({ elevation }) => `terrain:${elevation}`,
})

family.keys // ['terrain:flat', 'terrain:dem']
family.emit('wgsl') // Map { 'terrain:flat' => '…', 'terrain:dem' => '…' }
family.get('terrain:dem')?.reflection // that variant's own reflection
```

변형마다 모듈, 그 모듈의 리플렉션, 키가 들어 있습니다. `emit`은 어느 타깃이든 키마다 전처리기 없는
소스를 하나씩 반환합니다. define을 이미 소유한 GLSL 호스트에는 `emitGuarded`가 있습니다. 이 함수는
같은 행렬을 소스 하나로 하향 변환하며, 그 안에 `#if` ladder(조건이 줄줄이 이어진 분기)를
생성합니다. 키마다 분기가 하나씩 있고, 각 분기는 `emit`이 만드는 코드와 같으며, 모든 분기가
공유하는 프리앰블은 ladder 위로 끌어올립니다. 이 형태와 변형에 요구하는 조건은 `variantFamily`의
참조 페이지에 있습니다.

### 특수화된 프로그램의 정체성

특수화된 프로그램은 별도의 프로그램이므로, 특수화에 사용한 모든 축을 프로그램 식별 키에 포함해야 합니다. 파이프라인 캐시 id와 재컴파일 없이 결과를 제공하는 사전 생성 아티팩트 id가 이에 해당합니다. 키에는 파일 선택에 사용한 것과 같은 정보를 담아야 합니다.

```ts
const keyFor = (hasElevation: boolean, method: number) =>
  `${hasElevation ? 'dem' : 'flat'}:${method}`
```

키가 짧아서 생기는 실패에는 오류가 따르지 않습니다. 빌드가 읽는 것보다 적게 담은 키는 한 변형의 컴파일된 셰이더를 다른 변형의 드로에 넘깁니다. 컴파일되고, 링크되고, 렌더링되지만 픽셀이 틀립니다. 빌드에 축을 추가할 때는 같은 커밋에서 키에도 추가해야 합니다. `variantFamily`는 축에 대한 함수로 키를 받으며, 두 점의 키가 같으면 오류를 던져 빌드 시점에 충돌을 보고합니다.
