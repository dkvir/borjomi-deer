uniform float time;
uniform vec3 resolution;
uniform float opacity;
varying vec2 vUv;

#define UI0 1597334673U
#define UI1 3812015801U
#define UI2 uvec2(UI0, UI1)
#define UIF (1.0 / float(0xffffffffU))

vec2 hash(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)),
             dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p * 0.0001) * 43758.5453123);
}

float noise(vec2 p) {
    const float K1 = 0.366025404;
    const float K2 = 0.211324865;

    vec2 i = floor(p + (p.x + p.y) * K1);

    vec2 a = p - i + (i.x + i.y) * K2;
    vec2 o = (a.x > a.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec2 b = a - o + K2;
    vec2 c = a - 1.0 + 2.0 * K2;

    vec3 h = max(0.5 - vec3(dot(a, a), dot(b, b), dot(c, c)), 0.0);

    vec3 n = h * h * h * h * vec3(dot(a, hash(i + 0.0)), dot(b, hash(i + o)), dot(c, hash(i + 1.0)));

    return dot(n, vec3(70.0));
}

float fbm(vec2 uv) {
    float f;
    mat2 m = mat2(2.6, 1.2, -1.2, 1.6);
    f = 0.5000 * noise(uv);
    uv = m * uv;
    f += 0.2500 * noise(uv);
    uv = m * uv;
    f += 0.1250 * noise(uv);
    uv = m * uv;
    f += 0.0625 * noise(uv);
    f = 0.4 + 0.2 * f;
    return f;
}

void main() {
    vec2 uv = (gl_FragCoord.xy / resolution.x) * 2.0 - vec2(1.0, resolution.y / resolution.x);
    vec2 q = 0.8 - vUv;
    q.x *= 0.25;
    q.y *= 0.07;

    float strength = floor(20.);
    float T3 = max(3., 1.25 * strength) * time * 0.6 + pow(abs(q.y), 1.25) * 2.;

    float n = fbm(vec2(strength * q.x, strength * q.y) - vec2(0, T3));
    
    strength = 26.;
    float T3B = max(3., 1.25 * strength) * time * 0.6 + pow(abs(q.y), 1.25) * 2.;
    n = n * 0.5 + (n * 0.5) / (0.001 + 1.5 * fbm(vec2(strength * q.x, strength * q.y) - vec2(0, T3B)));
    
    // float intensity = abs(sin(time * 0.2));
    float intensity = 0.0;
    // n *= 1. + pow(intensity, 8.) * 0.5;

    float c = 1. - (70. / abs(pow(q.y, 1.) * 4. + 1.)) * pow(max(0., length(q * vec2(1.8 + q.y * 1.5, .75)) - n * max(0., q.y + .25)), 3.2);

    float c1 = n * c * ((0.7 + pow(intensity, 0.8) * 0.9 - pow(intensity, 4.) * 0.4) - pow((1.0) * uv.y, 2.));
    c1 = c1 * 1.05 + sin(c1 * 3.4) * 0.4;
    c1 *= 0.95 - pow(q.y, 2.0);
    c1 = clamp(c1, 0.4, 1.0);

    vec3 col = vec3(2.6 * c1 * c1 * c1, 2.7 * c1 * c1 * c1 * c1, 0.7 * c1 * c1 * c1 * c1);
    vec3 grad = vec3(0.6 - vUv.y) * 0.65;
    col = col.zyx;

    float a = c * (1. - pow(abs(uv.y), 1.));
    vec4 waterColor = vec4(mix(vec3(0.), col, a), grad);

    gl_FragColor = waterColor;
}
