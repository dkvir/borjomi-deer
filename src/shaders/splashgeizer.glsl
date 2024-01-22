
uniform sampler2D uTexture;
uniform float uTime;
uniform float umaxscale;

varying vec2 vUv;



vec4 getTexture(float del, vec2 pos, float angle){

    vec2 center = pos; // center of the plane
	float uSpeed = 1.4;
	float delay = del;
    float maxScale = umaxscale; // maximum scale of the texture
    float duration = 1.2; // duration of the animation in seconds
    float elapsedTime = mod((uTime - delay) * uSpeed, duration); // current time in the animation
    float t = elapsedTime / duration; // time percentage (0-1)
    float scale = mix(0.0, maxScale, smoothstep(1.0, 0.0, t/0.7)); // scale factor
    float alpha =  smoothstep(0.5, 0.4, t); // alpha value for fading out

    // Construct the rotation matrix
    float cosTheta = cos(angle);
    float sinTheta = sin(angle);
    mat2 rotation = mat2(cosTheta, sinTheta, -sinTheta, cosTheta); 



    vec2 uv = vUv - (1.0 - center); // shift uv coordinates to center
    uv = rotation * uv; // apply rotation
    uv *= scale * 0.5; // scale uv coordinates
    uv += center; // shift uv coordinates back
    vec4 texColor = texture2D(uTexture, uv);
    vec3 mixColor = vec3(0., 0.700, 0.550);
    vec3 mixedColor = mix(texColor.rgb, mixColor, 0.01);
	return vec4(mixedColor, 0.3 * alpha * (texColor.a/5.));
    
}

  void main() {
    gl_FragColor = 	
    getTexture(0.0, vec2(0.5, 0.57),0.2)
    + getTexture(0.3, vec2(0.5, 0.55),0.8)
	+ getTexture(0.5, vec2(0.5, 0.58), -1.6)
    + getTexture(0.7, vec2(0.5, 0.59), 3.0 )
    + getTexture(0.9, vec2(0.5, 0.6), 0.2)
	+ getTexture(1.1, vec2(0.5, 0.64),1.5)
    + getTexture(1.3, vec2(0.5, 0.45),1.5)
    + getTexture(1.5, vec2(0.5, 0.54),0.5)
    + getTexture(1.7, vec2(0.5, 0.58),1.0)
    + getTexture(1.9, vec2(0.5, 0.45),-1.0)
    + getTexture(2.0, vec2(0.5, 0.5),2.5)
    + getTexture(0.6, vec2(0.5, 0.5),-2.0)
    + getTexture(0.8, vec2(0.5, 0.5),2.0)
    + getTexture(1.15, vec2(0.5, 0.5), 2.5)
    + getTexture(0.3,  vec2(0.5, 0.5), 3.0)
    + getTexture(0.75, vec2(0.5, 0.5),-0.5)
    + getTexture(1.1, vec2(0.5, 0.5), 2.5)    
    + getTexture(0.5, vec2(0.5, 0.5), 0.6)    
    + getTexture(0.7, vec2(0.5, 0.5), 0.4)    
    + getTexture(1.0, vec2(0.5, 0.5), 0.8)    
    + getTexture(0.5, vec2(0.5, 0.5), 0.)    
    + getTexture(0.7, vec2(0.5, 0.5), 0.)    
    + getTexture(1.0, vec2(0.5, 0.5), 0.)    
	
	
	
	;
  }

