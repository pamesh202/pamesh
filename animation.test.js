const { createAnimationLoop } = require('./animation');

describe('Animation Loop', () => {
    let torusKnot;
    let renderer;
    let scene;
    let camera;
    let windowObj;

    beforeEach(() => {
        torusKnot = { rotation: { y: 0 } };
        renderer = { render: jest.fn() };
        scene = {};
        camera = {};
        windowObj = { requestAnimationFrame: jest.fn() };
    });

    it('should increment torusKnot rotation and call render', () => {
        const animate = createAnimationLoop(torusKnot, renderer, scene, camera, windowObj);
        animate();

        expect(windowObj.requestAnimationFrame).toHaveBeenCalledWith(animate);
        expect(torusKnot.rotation.y).toBeCloseTo(0.003);
        expect(renderer.render).toHaveBeenCalledWith(scene, camera);
    });

    it('should handle multiple calls', () => {
        const animate = createAnimationLoop(torusKnot, renderer, scene, camera, windowObj);
        animate();
        animate();

        expect(torusKnot.rotation.y).toBeCloseTo(0.006);
        expect(renderer.render).toHaveBeenCalledTimes(2);
    });
});
