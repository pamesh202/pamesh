import asyncio
import os
import re
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={'width': 1200, 'height': 800})

        with open('index.html', 'r', encoding='utf-8') as f:
            html = f.read()

        # Strip external scripts to avoid timeouts
        html = re.sub(r'<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js[^>]+></script>', '', html)
        html = re.sub(r'<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap[^>]+></script>', '', html)
        html = re.sub(r'<link href="https://fonts.googleapis.com[^>]+>', '', html)

        # Mock missing globals
        mock_scripts = """
        <script>
            window.THREE = {
                Scene: function() { this.add = function(){}; },
                PerspectiveCamera: function() { this.updateProjectionMatrix = function(){}; this.position = {z:0}; },
                WebGLRenderer: function() { this.setSize = function(){}; this.render = function(){}; },
                TorusKnotGeometry: function() {},
                MeshPhongMaterial: function() {},
                Mesh: function() { this.rotation = {y:0}; },
                PointLight: function() { this.position = {set: function(){}}; }
            };
            window.gsap = {
                registerPlugin: function() {},
                utils: { toArray: function() { return []; } },
                from: function() {}
            };
            window.ScrollTrigger = {};
        </script>
        """
        html = html.replace('<body>', f'<body>{mock_scripts}')

        await page.set_content(html)

        # Dispatch mouse move events
        await page.mouse.move(500, 400)
        await page.wait_for_timeout(200) # Wait for animation frame and transition
        await page.screenshot(path='screenshot.png')

        # Test coordinates of cursor
        dot = page.locator('#cursor')
        aura = page.locator('#cursor-aura')

        dot_style = await dot.evaluate("el => el.style.transform")
        aura_style = await aura.evaluate("el => el.style.transform")

        print(f"Dot transform: {dot_style}")
        print(f"Aura transform: {aura_style}")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
