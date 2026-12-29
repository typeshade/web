---
id: migrating-a-glsl-shader
source: 39060b96cc2307c47e3f4bf482ff68a48b26b91379ad1e14ebe8bac15422d523
sourceLine: 3472
rules: 12.3 zj4pTpOCEs4q-ElHTn8keFsKxccapOT1Jo6dePmGTBo=
---

이 페이지는 기존 GLSL ES 3.00 셰이더를 옮기는 경우를 위한 구문 대응표입니다. GLSL 구문을 `"use typeshade"` 파일에서 표현하는 방법과 타깃별 생성 결과를 설명합니다. 가이드의 다른 페이지는 새 셰이더를 작성하는 순서로 구성되어 있습니다.

### 구문 대응표

구문 대응표는 유니폼 블록, 전처리기 분기, `#include`, 확장 지시문처럼 옮길 때 확인할 GLSL 소스 요소를 나열합니다. 표기 열의 링크는 관련 설명으로 연결되며, 설명 열은 변경되는 동작을 요약합니다.

| GLSL 구문                              | `"use typeshade"` 표기                                                                | WGSL 결과                               | 설명                                                                                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `uniform Block { … } name;`            | [`declare const name: uniform<Block>`](/guide/authoring/layouts-and-resources/)       | `@group`/`@binding` `var<uniform>`      | std140 레이아웃은 `reflect()`에서 얻으므로 오프셋을 손으로 셀 일이 없습니다                                                                                              |
| 따로 선언한 `uniform float u_x;`       | 유니폼 구조체의 필드                                                                  | `var<uniform>` 구조체의 필드            | `declare const u_x: uniform<f32>`도 컴파일되며, 멤버가 하나인 std140 블록이 됩니다. 호스트의 prelude에 따로 선언된 유니폼은 `declare const u_x: extern<f32>;`입니다(§79) |
| 호스트의 prelude가 선언한 함수         | `declare function f(p: vec2): vec4;` (§79)                                            | 같은 호출을 타깃별 표기로               | 함수가 값을 계산하기만 하면 앞에 `@pure`를 씁니다(아래). [`docs/use-typeshade-surface.md`](docs/use-typeshade-surface.md) §79                                            |
| 호스트의 prelude가 선언한 전역         | `declare const u: extern<f32>;` (§79)                                                 | 같은 읽기를 타깃별 표기로               | [`docs/use-typeshade-surface.md`](docs/use-typeshade-surface.md) §79                                                                                                     |
| 호스트의 prelude가 선언한 블록         | 없음. IR 빌더의 `hostUniform`과 `hostBlock`                                           | 같은 참조를 타깃별 표기로               | [`docs/ir-builder.md`](docs/ir-builder.md)에 있습니다                                                                                                                    |
| 함수 매개변수의 `in` / `out` / `inout` | 없음 / [함수가 쓰는 객체](#an-object-a-function-writes-and-a-value-it-gives-back)     | 포인터 매개변수                         | 객체는 호출한 쪽의 것이고, 값은 돌려줍니다                                                                                                                               |
| 이 모듈이 결정하는 `#ifdef FEATURE`    | [변형마다 파일 하나](/guide/authoring/conditional-programs/)                          | 전처리기 없음                           | 바인딩을 선언하지 않는 변형에는 그 바인딩이 아예 없습니다                                                                                                                |
| 호스트가 결정하는 `#ifdef FEATURE`     | [`variantFamily`](/guide/authoring/conditional-programs/)                             | 행렬의 점마다 모듈 하나                 | `emitGuarded`는 define을 소유한 GLSL 호스트를 위해 `#if` ladder를 생성하며, 각 분기는 따로 만든 변형과 바이트 단위로 같습니다                                            |
| 값 하나만 달라지는 변형                | [`override<T>`와 `overrideValues`](/guide/authoring/conditional-programs/)            | `override`와 파이프라인 상수            | 이런 경우 별도 변형을 만들면 파이프라인만 쓸데없이 늘어납니다                                                                                                            |
| 다른 렌더 타깃에 쓰는 변형             | [파일 하나, 출력 조합마다 진입점 하나](/guide/authoring/conditional-programs/)        | 모듈 하나, 조합마다 진입점 하나         | `render({ fragment })`나 `emitGlslStages(m, { fragmentEntry })`가 진입점 이름을 지정합니다                                                                               |
| `#include "helper.glsl"`               | [다른 셰이더 파일에서 `import`](/guide/authoring/functions-and-entry-points/)         | 모듈 하나                               | 자기 프로그램을 조립하는 호스트에는 `emitGlslFragment`와 `emitFragment`가 모듈 조각을 반환합니다                                                                         |
| `precision mediump float;`             | [생성 옵션 `floatPrecision`](/guide/authoring/glsl-float-precision/)                  | 없음. WGSL에는 정밀도 한정자가 없습니다 | 생성할 때 스테이지 전체의 기본값을 정합니다                                                                                                                              |
| `usampler2D` and `isampler2D`          | [`texture_2d<u32>`와 `texture_2d<i32>`](/guide/authoring/layouts-and-resources/)      | `texture_2d<u32>` and `texture_2d<i32>` | 샘플러 정밀도 줄은 알아서 생성됩니다                                                                                                                                     |
| `#extension … : require`               | [그 기능이 필요한 쓰임, 또는 `"enable …"`](/guide/authoring/capabilities-extensions/) | `enable …;`                             | 프로필에 해당 행이 없는 백엔드에서는 SD0030으로 실패합니다(fail closed). 어떤 기능이 WGSL에서 살아남는지도 그 페이지에 있습니다                                          |
| 최적화 패스 뒤 두 생성 결과 비교       | [`semanticDiff`](/guide/authoring/production-emit/)                                   | 같음                                    | IR과 리플렉션을 비교하므로 폴딩이나 이름 변경에 diff가 묻히지 않습니다. 배포용 플러그인을 `transforms`로 선언하면 그 재작성은 `explained`로 분류됩니다                   |

가장 흔한 경우는 첫 행, 곧 이 모듈이 소유한 블록입니다. 구조체와 바인딩을 선언하고 필드는 이름으로 읽습니다.

```ts
"use typeshade";

interface Camera {
  u_matrix: mat4;
  u_viewport_px: vec2;
}

// uniform Camera { mat4 u_matrix; vec2 u_viewport_px; } u_camera;
declare const u_camera: uniform<Camera>;

@vertex
export function vs(pos: vec2): vec4 {
  return u_camera.u_matrix * vec4(pos / u_camera.u_viewport_px, 0., 1.);
}
```

호스트의 prelude가 선언한 함수는 `declare function`으로 씁니다. 컴파일러는 본문을 읽을 수 없으므로, 호출은 쓴 자리에서 쓴 횟수만큼 실행됩니다. 함수가 인자와 유니폼처럼 호출(invocation) 동안 바뀌지 않는 값으로 값을 계산하기만 하면, 선언 앞에 `@pure`를 씁니다.

```ts
"use typeshade";

// vec4 project(vec2 p, float h), in the text of the host
@pure declare function project(p: vec2, h: f32): vec4;

@vertex
export function vsHost(pos: vec2): vec4 {
  return project(pos, 0.5);
}
```

그러면 컴파일러는 같은 두 호출을 하나로 합치고, 값을 아무도 쓰지 않는 호출을 없앨 수 있습니다. 함수가 무엇이든 쓰거나, discard하거나, 배리어가 있거나, 프래그먼트 진입점에서 미분이나 암시적 LOD 샘플을 구하면 `@pure`를 쓰지 마십시오. 이때는 진단 없이 그림이 틀립니다. 전체 조건은 [`docs/use-typeshade-surface.md`](docs/use-typeshade-surface.md) §79에 있습니다.

### 내장 값

내장 값은 하드웨어가 스테이지에 제공하는 값입니다. WGSL 이름을 사용하며 매개변수나 구조체 필드에 타입 `builtin<"id">`로 지정합니다. `gl_*` 이름이나 오타를 사용하면 올바른 TypeShade 표기를 안내하는 오류가 발생합니다. 이후 각 백엔드는 id를 타깃의 표기로 변환합니다.

| GLSL 전역 변수                     | `"use typeshade"` 표기                     | 설명                                                                                                                                                                                                                  |
| ---------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gl_Position`                      | 버텍스 출력의 `builtin<"position">`        | GLSL에서는 `gl_Position`에 씁니다. 구조체 없이 `vec4`만 돌려주는 버텍스 진입점은 위치를 반환합니다                                                                                                                    |
| `gl_FragCoord`                     | 프래그먼트 입력의 `builtin<"position">`    | GLSL에서는 `gl_FragCoord`를 읽습니다. y축 원점에 주의해야 합니다. GL 윈도우 좌표는 왼쪽 아래가, WGSL 프레임버퍼 좌표는 왼쪽 위가 원점입니다. 그러니 `.y`를 쓰기 전에 타깃마다 뒤집거나, 위아래 대칭인 값을 계산합니다 |
| `gl_VertexID`                      | `vi: builtin<"vertex_index">`              | GLSL에서는 읽을 때 `uint(gl_VertexID)`로 감쌉니다. 언어 표면은 이 값을 u32로 두지만 GLSL에서는 int이기 때문입니다                                                                                                     |
| `gl_InstanceID`                    | `ii: builtin<"instance_index">`            | 마찬가지로 `uint()`로 감쌉니다                                                                                                                                                                                        |
| `gl_FrontFacing`                   | `front: builtin<"front_facing">`           |                                                                                                                                                                                                                       |
| `gl_FragDepth`                     | 반환 구조체 필드의 `builtin<"frag_depth">` |                                                                                                                                                                                                                       |
| `gl_PointSize` and `gl_PointCoord` | 두 생성기 모두 지원하지 않음               | 포인트 크기 상한은 벤더마다 다르며, WebGPU의 점 프리미티브는 항상 한 픽셀입니다. 버텍스 스테이지에서 인스턴싱한 쿼드를 펼치고, 모서리 uv는 `vec2`로 넘겨 보간합니다                                                   |
| float `mod(x, y)`                  | 내장 함수 `mod()`                          | 이쪽은 floor-mod입니다. `%`는 trunc-mod이며, WGSL의 의미이고 GLSL에서도 같은 뜻으로 생성됩니다. 음수 피연산자에서 원하는 의미에 따라 고릅니다                                                                         |

프래그먼트 스테이지는 버텍스 스테이지와 같은 `position` 내장 값 이름으로 프레임버퍼 좌표를 읽습니다. 깊이는 반환 구조체의 필드로 출력합니다.

```ts
"use typeshade";

interface FragOut {
  color: vec4;
  depth: builtin<"frag_depth">;
}

@fragment
export function fsCoord(pos: builtin<"position">): FragOut {
  return { color: vec4(pos.x * 0.001, pos.y * 0.001, 0., 1.), depth: 0.5 };
}
```

### WebGL2만 타깃으로 삼기

중립 이름은 구문 표기이며 GLSL 생성기의 지원 범위를 제한하지 않습니다. 일부 규칙은 WebGL2 출력의 동작을 명확히 정합니다. `round`는 `roundEven`으로 생성하며, float `%`는 GLSL ES 3.00에서 컴파일할 수 있는 trunc-mod로 생성합니다.

드로에서 사용하는 `"read_write"` 스토리지 바인딩, `{ interpolate: "linear" }`처럼 GLSL 백엔드에서 아직 지원하지 않는 형태를 써도 파일은 컴파일할 수 있습니다. `compile()`은 WGSL을 유지하고 `glsl`은 undefined로 두며, 이유를 `TS8015` 경고로 보고합니다. 반대로 `gl_PointSize`처럼 언어에 아직 표기가 없는 GLSL 구문은 `"use typeshade"` 파일에서 아직 지원하지 않습니다. 이런 구문을 생성해야 하는 엔진은 IR 빌더의 raw 문(statement)을 사용합니다. 사용법과 raw 문이 모듈의 나머지 처리에 미치는 제약은 [`docs/ir-builder.md`](docs/ir-builder.md)에 설명되어 있습니다.
