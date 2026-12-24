import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import type { Panel } from '@/domain/types'
import { LABEL_H, WINDOW_H, computeSlots, enclosureSize, innerWidth, labelY, moduleY, rowTop } from './layout'
import { labelStripTexture, shadowTexture, testStickerTexture } from './textures'

/** Coffret blanc, plastron ajouré, porte-étiquettes et intérieur sombre. */
export function Enclosure({ panel }: { panel: Panel }) {
  const rows = panel.rows.length
  const iw = innerWidth(panel.modulesPerRow)
  const { w, h } = enclosureSize(rows, panel.modulesPerRow)

  const plastronGeometry = useMemo(() => {
    const pw = w - 1.3
    const ph = h - 1.3
    const r = 0.7
    const shape = new THREE.Shape()
    shape.moveTo(-pw / 2 + r, -ph / 2)
    shape.lineTo(pw / 2 - r, -ph / 2)
    shape.quadraticCurveTo(pw / 2, -ph / 2, pw / 2, -ph / 2 + r)
    shape.lineTo(pw / 2, ph / 2 - r)
    shape.quadraticCurveTo(pw / 2, ph / 2, pw / 2 - r, ph / 2)
    shape.lineTo(-pw / 2 + r, ph / 2)
    shape.quadraticCurveTo(-pw / 2, ph / 2, -pw / 2, ph / 2 - r)
    shape.lineTo(-pw / 2, -ph / 2 + r)
    shape.quadraticCurveTo(-pw / 2, -ph / 2, -pw / 2 + r, -ph / 2)
    for (const row of panel.rows) {
      const y = moduleY(row.index, rows)
      const hw = iw / 2 + 0.05
      const hh = WINDOW_H / 2
      const hole = new THREE.Path()
      hole.moveTo(-hw, y - hh)
      hole.lineTo(-hw, y + hh)
      hole.lineTo(hw, y + hh)
      hole.lineTo(hw, y - hh)
      hole.lineTo(-hw, y - hh)
      shape.holes.push(hole)
    }
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.35,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 2,
      curveSegments: 6,
    })
    geo.translate(0, 0, -0.43)
    return geo
  }, [panel, rows, w, h, iw])

  const labelTextures = useMemo(
    () => panel.rows.map((row) => (row.devices.some((d) => d.boardLabel) ? labelStripTexture(row, panel.modulesPerRow) : null)),
    [panel],
  )
  const slots = useMemo(() => computeSlots(panel), [panel])
  const sticker = testStickerTexture()
  const shadow = shadowTexture()

  return (
    <group>
      {/* ombre portée sur le mur */}
      <mesh position={[0.8, -1.4, -7.35]}>
        <planeGeometry args={[w + 16, h + 18]} />
        <meshBasicMaterial map={shadow} transparent opacity={0.85} depthWrite={false} />
      </mesh>

      {/* caisson */}
      <RoundedBox args={[w, h, 7]} radius={0.9} smoothness={4} position={[0, 0, -3.95]}>
        <meshStandardMaterial color="#f1f2f3" roughness={0.42} metalness={0} />
      </RoundedBox>

      {/* plastron */}
      <mesh geometry={plastronGeometry}>
        <meshStandardMaterial color="#f7f7f6" roughness={0.38} metalness={0} />
      </mesh>

      {/* rainures entre bandeaux */}
      {panel.rows.slice(1).map((row) => (
        <mesh key={`groove-${row.index}`} position={[0, rowTop(row.index, rows) + 0.15, 0.02]}>
          <boxGeometry args={[w - 1.6, 0.06, 0.05]} />
          <meshStandardMaterial color="#cfd2d6" roughness={0.6} />
        </mesh>
      ))}

      {/* intérieur sombre derrière chaque fenêtre (visible quand un module est extrait) */}
      {panel.rows.map((row) => (
        <group key={`inside-${row.index}`} position={[0, moduleY(row.index, rows), -1.4]}>
          <mesh>
            <planeGeometry args={[iw + 0.2, WINDOW_H]} />
            <meshStandardMaterial color="#121418" roughness={0.9} />
          </mesh>
          {/* rail DIN */}
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[iw + 0.2, 3.5, 0.1]} />
            <meshStandardMaterial color="#9aa0a8" metalness={0.75} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* porte-étiquettes transparents + étiquettes imprimées */}
      {panel.rows.map((row, i) => {
        const tex = labelTextures[i]
        if (!tex) return null
        const y = labelY(row.index, rows)
        return (
          <group key={`label-${row.index}`} position={[0, y, 0]}>
            <mesh position={[0, 0, 0.06]}>
              <planeGeometry args={[iw, LABEL_H - 0.12]} />
              <meshStandardMaterial map={tex} roughness={0.7} />
            </mesh>
            <RoundedBox args={[iw + 0.7, LABEL_H + 0.25, 0.32]} radius={0.12} smoothness={3} position={[0, 0, 0.2]}>
              <meshPhysicalMaterial
                color="#cfe0ff"
                transparent
                opacity={0.22}
                roughness={0.08}
                metalness={0}
                clearcoat={1}
                clearcoatRoughness={0.05}
                depthWrite={false}
              />
            </RoundedBox>
            {/* liseré bleuté du porte-étiquette */}
            <mesh position={[0, LABEL_H / 2 + 0.05, 0.37]}>
              <boxGeometry args={[iw + 0.7, 0.07, 0.02]} />
              <meshBasicMaterial color="#8fb3ff" transparent opacity={0.6} />
            </mesh>
          </group>
        )
      })}

      {/* autocollants « test » sous les interrupteurs différentiels */}
      {slots
        .filter((s) => s.device.kind === 'differentiel')
        .map((s) => (
          <mesh key={`sticker-${s.device.id}`} position={[s.x - 0.1, s.y - WINDOW_H / 2 - 1.55, 0.03]}>
            <planeGeometry args={[2.9, 1.16]} />
            <meshStandardMaterial map={sticker} roughness={0.6} />
          </mesh>
        ))}
    </group>
  )
}
