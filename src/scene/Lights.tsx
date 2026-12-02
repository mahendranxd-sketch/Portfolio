/**
 * Golden-hour key from the window (back-left), lavender sky fill, warm front bounce.
 * The lamp's spotlight lives in <Lamp/>, the screen spill in <CRTMonitor/>.
 */
export default function Lights() {
  return (
    <>
      <hemisphereLight args={['#c3a6e6', '#4a2a1c', 1.15]} />
      <directionalLight
        position={[-14, 14, -22]}
        color="#ffae78"
        intensity={3.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={16}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={70}
      />
      <directionalLight position={[6, 8, 20]} color="#ffcfa6" intensity={0.9} />
      <pointLight position={[-6, 6, -2]} color="#ff9c7a" intensity={30} distance={18} decay={1.6} />
    </>
  )
}
