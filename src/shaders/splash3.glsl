#define PI 3.14159265359

uniform sampler2D uTexture;
uniform float uTime;
uniform float umaxscale;

varying vec2 vUv;

float getRadialAlpha(vec2 uv, vec2 center, float maxRadius) {
    float dist = length(uv - center) / maxRadius;
    return smoothstep(0.6, 0.0, dist);
}

vec4 getTexture(float del, vec2 pos, float angle, float maxRadius) {
    vec2 center = pos; // center of the plane
    float uSpeed = 3.;
    float delay = del;
    float maxScale = umaxscale; // maximum scale of the texture
    float duration = 1.7; // duration of the animation in seconds
    float elapsedTime = mod((uTime - delay) * uSpeed, duration); // current time in the animation
    float t = elapsedTime / duration; // time percentage (0-1)
    float scale = mix(0.0, maxScale, smoothstep(1.0, 0.0, t / 0.7)); // scale factor
    float alpha = smoothstep(0.4, 0.2, t); // alpha value for fading out

    // Construct the rotation matrix
    float cosTheta = cos(angle);
    float sinTheta = sin(angle);
    mat2 rotation = mat2(cosTheta, sinTheta, -sinTheta, cosTheta);

    vec2 uv = vUv - (1.0 - center); // shift uv coordinates to center
    uv = rotation * uv*2.;             // apply rotation
    uv *= scale * 0.6;              // scale uv coordinates
    uv += center;                   // shift uv coordinates back
    vec4 texColor = texture2D(uTexture, uv);
    vec3 mixColor = vec3(0.0, 0.500, 0.550);
    vec3 mixedColor = mix(texColor.rgb, mixColor, 0.01);

    float radialAlpha = getRadialAlpha(uv, center, maxRadius);
    return vec4(mixedColor, 0.3 * alpha * 1.7  * radialAlpha * (texColor.a / 2.0));
}


  void main() {
    float maxRadius = 0.3; // Adjust this value based on your preference
    gl_FragColor = 	
      getTexture(0.1, vec2(0.2, 0.5), 0.5, maxRadius)
    + getTexture(0.2, vec2(0.3, 0.5), 0.5, maxRadius)
	+ getTexture(0.3, vec2(0.4, 0.38), 0.5, maxRadius)
    + getTexture(0.4, vec2(0.5, 0.37), 0.5, maxRadius)
    + getTexture(0.5, vec2(0.6, 0.37), 0.5, maxRadius)
	+ getTexture(0.6, vec2(0.7, 0.4), 0.5, maxRadius)
    + getTexture(0.7, vec2(0.8, 0.5), 0.5, maxRadius)

    + getTexture(0.2, vec2(0.2, 0.5), 0.2, maxRadius)
    + getTexture(0.3, vec2(0.3, 0.5), 0.2, maxRadius)
	+ getTexture(0.4, vec2(0.4, 0.37), 0.2, maxRadius)
    + getTexture(0.5, vec2(0.5, 0.37), 0.2, maxRadius)
    + getTexture(0.6, vec2(0.6, 0.37), 0.2, maxRadius)
	+ getTexture(0.7, vec2(0.7, 0.37), 0.2, maxRadius)
    + getTexture(0.1, vec2(0.8, 0.5), 0.2, maxRadius)
    
    + getTexture(0.1, vec2(0.5, 0.37), 0.1, maxRadius)
    + getTexture(0.2, vec2(0.5, 0.37), 0.1, maxRadius)
	+ getTexture(0.3, vec2(0.5, 0.37), 0.1, maxRadius)
    + getTexture(0.4, vec2(0.5, 0.37), 0.1, maxRadius)
    + getTexture(0.5, vec2(0.5, 0.37), 0.1, maxRadius)
	+ getTexture(0.6, vec2(0.5, 0.37), 0.1, maxRadius)
    + getTexture(0.7, vec2(0.5, 0.37), 0.1, maxRadius)
  
 
   
  
  
	;
  }

