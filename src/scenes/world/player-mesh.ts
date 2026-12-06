import * as THREE from 'three';
import type { PlayerState } from '../../core/world';

/**
 * Modelo 3D estilizado Soft Pixel Art / HD-2D del personaje viajero de Kymos.
 * Proporciones acogedoras (~1.18 tiles de altura) diseñadas para armonizar con
 * la cabaña (3.2 tiles), cercas (0.8 tiles) y árboles de la Biblioteca de Recursos.
 */
export class PlayerCharacterMesh {
  public readonly group = new THREE.Group();

  private readonly bodyRig = new THREE.Group();
  private readonly leftLegPivot = new THREE.Group();
  private readonly rightLegPivot = new THREE.Group();
  private readonly leftArmPivot = new THREE.Group();
  private readonly rightArmPivot = new THREE.Group();
  private readonly shadowMesh: THREE.Mesh;

  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];

  private idleTime = 0;

  constructor() {
    const matSkin = this.createMat(0xf4cda8);
    const matHair = this.createMat(0x523428);
    const matTunic = this.createMat(0x567746);
    const matScarf = this.createMat(0xc86d51);
    const matBelt = this.createMat(0x4d352b);
    const matBoots = this.createMat(0x3c2720);
    const matPack = this.createMat(0x8a5b3c);
    const matHat = this.createMat(0xdca963);
    const matHatBand = this.createMat(0x7d4431);
    const matEyes = this.createMat(0x231815);
    const matLantern = new THREE.MeshBasicMaterial({ color: 0xffdf8e });
    this.ownedMaterials.push(matLantern);

    // Sombra suave de contacto pegada al suelo/puente
    const shadowGeo = new THREE.CircleGeometry(0.36, 18);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x1b1114,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    this.ownedGeometries.push(shadowGeo);
    this.ownedMaterials.push(shadowMat);
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.position.y = 0.025;
    this.group.add(this.shadowMesh);

    // Piernas articuladas
    this.leftLegPivot.position.set(-0.1, 0.32, 0);
    this.rightLegPivot.position.set(0.1, 0.32, 0);
    this.addBox(this.leftLegPivot, 0.13, 0.3, 0.14, matBoots, 0, -0.15, 0);
    this.addBox(this.rightLegPivot, 0.13, 0.3, 0.14, matBoots, 0, -0.15, 0);
    this.bodyRig.add(this.leftLegPivot, this.rightLegPivot);

    // Torso (túnica cálida de viajero + cinturón + bufanda terracota)
    this.addBox(this.bodyRig, 0.36, 0.38, 0.24, matTunic, 0, 0.5, 0);
    this.addBox(this.bodyRig, 0.38, 0.08, 0.26, matBelt, 0, 0.37, 0);
    this.addBox(this.bodyRig, 0.39, 0.09, 0.27, matScarf, 0, 0.68, 0);
    // Punta corta de la bufanda hacia atrás
    this.addBox(this.bodyRig, 0.1, 0.18, 0.06, matScarf, 0.11, 0.57, -0.15, 0.15, 0, 0);

    // Mochila artesanal con pequeño farolito cálido en la espalda (-Z)
    this.addBox(this.bodyRig, 0.26, 0.28, 0.14, matPack, 0, 0.51, -0.17);
    this.addBox(this.bodyRig, 0.28, 0.06, 0.16, matBelt, 0, 0.62, -0.17);
    this.addBox(this.bodyRig, 0.08, 0.1, 0.08, matLantern, -0.13, 0.42, -0.22);

    // Brazos articulados
    this.leftArmPivot.position.set(-0.23, 0.64, 0);
    this.rightArmPivot.position.set(0.23, 0.64, 0);
    this.addBox(this.leftArmPivot, 0.11, 0.28, 0.12, matTunic, 0, -0.12, 0);
    this.addBox(this.leftArmPivot, 0.1, 0.08, 0.1, matSkin, 0, -0.27, 0);
    this.addBox(this.rightArmPivot, 0.11, 0.28, 0.12, matTunic, 0, -0.12, 0);
    this.addBox(this.rightArmPivot, 0.1, 0.08, 0.1, matSkin, 0, -0.27, 0);
    this.bodyRig.add(this.leftArmPivot, this.rightArmPivot);

    // Cabeza + flequillo + ojos + sombrero cálido de ala suave
    this.addBox(this.bodyRig, 0.32, 0.3, 0.3, matSkin, 0, 0.86, 0);
    this.addBox(this.bodyRig, 0.34, 0.14, 0.32, matHair, 0, 0.94, -0.02);
    this.addBox(this.bodyRig, 0.34, 0.18, 0.08, matHair, 0, 0.84, -0.14);
    // Ojos mirando hacia +Z (frente del personaje)
    this.addBox(this.bodyRig, 0.05, 0.06, 0.03, matEyes, -0.075, 0.85, 0.15);
    this.addBox(this.bodyRig, 0.05, 0.06, 0.03, matEyes, 0.075, 0.85, 0.15);
    // Sombrero de campo cálido
    this.addBox(this.bodyRig, 0.52, 0.05, 0.5, matHat, 0, 1.01, 0);
    this.addBox(this.bodyRig, 0.34, 0.14, 0.34, matHat, 0, 1.1, 0);
    this.addBox(this.bodyRig, 0.355, 0.045, 0.355, matHatBand, 0, 1.05, 0);

    this.group.add(this.bodyRig);
  }

  public syncFromState(state: PlayerState, dtSec: number): void {
    this.idleTime += dtSec;

    this.group.position.set(state.x, state.y, state.z);
    this.bodyRig.rotation.y = state.facingRad;

    if (state.isMoving) {
      const swing = Math.sin(state.walkCycle);
      const legAmp = state.isSprinting ? 0.68 : 0.48;
      const armAmp = state.isSprinting ? 0.58 : 0.4;
      const bob = Math.abs(Math.sin(state.walkCycle)) * (state.isSprinting ? 0.09 : 0.06);

      this.leftLegPivot.rotation.x = swing * legAmp;
      this.rightLegPivot.rotation.x = -swing * legAmp;
      this.leftArmPivot.rotation.x = -swing * armAmp;
      this.rightArmPivot.rotation.x = swing * armAmp;
      this.bodyRig.position.y = bob;
      this.bodyRig.rotation.z = Math.sin(state.walkCycle) * 0.035;
      this.shadowMesh.scale.setScalar(1 - bob * 0.65);
    } else {
      const settle = Math.min(1, dtSec * 12);
      this.leftLegPivot.rotation.x *= 1 - settle;
      this.rightLegPivot.rotation.x *= 1 - settle;
      this.leftArmPivot.rotation.x *= 1 - settle;
      this.rightArmPivot.rotation.x *= 1 - settle;
      this.bodyRig.rotation.z *= 1 - settle;
      this.bodyRig.position.y = Math.sin(this.idleTime * 2.4) * 0.015;
      this.shadowMesh.scale.setScalar(1);
    }
  }

  public dispose(): void {
    for (const geo of this.ownedGeometries) {
      geo.dispose();
    }
    this.ownedGeometries.length = 0;
    for (const mat of this.ownedMaterials) {
      mat.dispose();
    }
    this.ownedMaterials.length = 0;
  }

  private createMat(hexColor: number): THREE.MeshLambertMaterial {
    const mat = new THREE.MeshLambertMaterial({ color: hexColor });
    this.ownedMaterials.push(mat);
    return mat;
  }

  private addBox(
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    rotX = 0,
    rotY = 0,
    rotZ = 0
  ): THREE.Mesh {
    const geo = new THREE.BoxGeometry(w, h, d);
    this.ownedGeometries.push(geo);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rotX, rotY, rotZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
}
