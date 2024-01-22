uniform sampler2D uTexture1; // Base color texture 1 (bottom texture)
uniform sampler2D uTexture2; // Base color texture 2 (top texture with transparency)
uniform float uParallaxStrength; // Adjust parallax strength as needed

varying vec2 uTileFactor; // Tile factor for both textures
varying vec2 vUv;
varying vec3 viewDir;


// Parallax mapping function
vec2 parallaxMapping(vec2 uv, vec3 viewDir, float depth, float strength) {
    return uv - vec2(viewDir.x, 0.0) * depth * strength; // Offset only on the x-axis
}

void main() {
    vec2 uTileFactor = vec2(1.0, 1.0);

    vec2 uv1 = parallaxMapping(vUv, viewDir, 2.5, uParallaxStrength);

    // Sample both textures
    vec4 texColor1 = texture2D(uTexture1, mod(uv1 * uTileFactor, 1.0));
    vec4 texColor2 = texture2D(uTexture2, mod(vUv * uTileFactor, 1.0)); // Ensure tiling for texture2

    // Blend textures based on alpha of the top texture
    vec3 mixedColor = mix(texColor1.rgb, texColor2.rgb, texColor2.a);

    // Ambient light color (converted from hexadecimal)
    vec3 ambientColor = vec3(0.070588, 0.149020, 0.149020); // Equivalent to 0x122626 in RGB

    // Apply ambient lighting
    mixedColor *= ambientColor;

    // Set the alpha value for the final color
    float finalAlpha = texColor1.a;

    gl_FragColor = vec4(mixedColor, finalAlpha);
}
