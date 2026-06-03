'use client';

import PixelBlast from './PixelBlast';

export default function ClientPixelBlast() {
    return (
        <div
            style={{
                width: '100%',
                height: '100vh',
                minWidth: '100vw',
                minHeight: '100vh',
                position: 'fixed',
                top: 0,
                left: 0,
                zIndex: 0,
            }}
        >
            <PixelBlast
                variant="circle"
                pixelSize={8}
                color="#9b87f5"
                patternScale={2}
                patternDensity={1.5}
                pixelSizeJitter={0.3}
                enableRipples
                rippleSpeed={0.5}
                rippleThickness={0.15}
                rippleIntensityScale={2.0}
                liquid
                liquidStrength={0.15}
                liquidRadius={1.5}
                liquidWobbleSpeed={4}
                speed={0.8}
                edgeFade={0.15}
                transparent={false}
            />
        </div>
    );
}
