
varying vec3 viewDir; // View direction to be passed to the fragment shader
varying vec2 vUv;




void main() {
    // Calculate the view direction in world space
    vUv = uv;
    vec4 worldPosition = modelViewMatrix * vec4(position, 1.0);
    viewDir = normalize(-worldPosition.xyz);

   
    // Other standard vertex shader calculations
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
