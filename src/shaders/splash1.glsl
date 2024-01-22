
uniform sampler2D uTexture;
uniform sampler2D uTexture2;
uniform float uTime;
uniform float umaxscale;

varying vec2 vUv;



vec4 getTexture(float del, vec2 pos, float angle){

    vec2 center = pos; // center of the plane
	float uSpeed = 0.9;
	float delay = del;
    float maxScale = umaxscale; // maximum scale of the texture
    float duration = 1.2; // duration of the animation in seconds
    float elapsedTime = mod((uTime - delay) * uSpeed, duration); // current time in the animation
    float t = elapsedTime / duration; // time percentage (0-1)
    float scale = mix(0.0, maxScale, smoothstep(1.0, 0.0, t/1.2)); // scale factor
    float alpha =  smoothstep(1.0, 0.0, t); // alpha value for fading out

    // Construct the rotation matrix
    float cosTheta = cos(angle);
    float sinTheta = sin(angle);
    mat2 rotation = mat2(cosTheta, sinTheta, -sinTheta, cosTheta); 



    vec2 uv = vUv - (1.0 - center); // shift uv coordinates to center
    uv = rotation * uv; // apply rotation
    uv *= scale * 0.5; // scale uv coordinates
    uv += center; // shift uv coordinates back
    vec4 texColor = texture2D(uTexture, uv);
    vec3 mixColor = vec3(0., 0.500, 0.550);
    vec3 mixedColor = mix(texColor.rgb, mixColor, 0.4);
	return vec4(mixedColor, 0.3 * alpha * (texColor.a/2.));
    
}

  void main() {
    gl_FragColor = 	
    getTexture(0.0, vec2(0.55, 0.5),0.2)
    + getTexture(0.2, vec2(0.5, 0.7),0.8)
	+ getTexture(0.3, vec2(0.45, 0.13), -1.6)
    + getTexture(0.4, vec2(0.5, 0.85), 3.0 )
    + getTexture(0.25, vec2(0.55, 0.6), 0.2)
	+ getTexture(0.1, vec2(0.55, 0.32),1.5)
    + getTexture(0.3, vec2(0.55, 0.35),1.5)
    + getTexture(0.2, vec2(0.4, 0.6),0.5)
    + getTexture(0.9, vec2(0.55, 0.12),1.0)
    + getTexture(1.0, vec2(0.45, 0.25),-1.0)
    + getTexture(1.2, vec2(0.5, 0.35),2.5)
    + getTexture(0.6, vec2(0.5, 0.85),-2.0)
    + getTexture(0.8, vec2(0.5, 0.72),2.0)
    + getTexture(1.15, vec2(0.6, 0.4), 2.5)
    + getTexture(0.3,  vec2(0.6, 1.0), 3.0)
    + getTexture(0.75, vec2(0.46, 0.3),-0.5)
    + getTexture(1.1, vec2(0.45, 0.83), 2.5)    
    + getTexture(0.5, vec2(0.6, 0.88), 0.6)    
    + getTexture(0.7, vec2(0.7, 0.9), 0.4)    
    + getTexture(1.0, vec2(0.8, 0.94), 0.8)    
    + getTexture(0.5, vec2(0.6, 0.15), 0.)    
    + getTexture(0.7, vec2(0.7, 0.18), 0.)    
    + getTexture(1.0, vec2(0.8, 0.15), 0.)    
	
	
	
	;
  }

