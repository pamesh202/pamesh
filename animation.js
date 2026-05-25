function createAnimationLoop(torusKnot, renderer, scene, camera, windowObj = window) {
    let animationFrameId;
    function animate() {
        if (windowObj.requestAnimationFrame) {
            animationFrameId = windowObj.requestAnimationFrame(animate);
        }
        if (torusKnot && torusKnot.rotation) {
            torusKnot.rotation.y += 0.003;
        }
        if (renderer && scene && camera) {
            renderer.render(scene, camera);
        }
        return animationFrameId; // Return for testing
    }
    return animate;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createAnimationLoop };
}
