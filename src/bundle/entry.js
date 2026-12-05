import ForceGraph3D from '3d-force-graph';
import { Vector2, Vector3, Points, BufferGeometry, Float32BufferAttribute, PointsMaterial, FogExp2, Mesh, SphereGeometry, MeshBasicMaterial } from 'three';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { forceX, forceY, forceZ, forceCollide } from 'd3-force-3d';
window.G3 = { ForceGraph3D, UnrealBloomPass, forceX, forceY, forceZ, forceCollide,
  THREE: { Vector2, Vector3, Points, BufferGeometry, Float32BufferAttribute, PointsMaterial, FogExp2, Mesh, SphereGeometry, MeshBasicMaterial } };
