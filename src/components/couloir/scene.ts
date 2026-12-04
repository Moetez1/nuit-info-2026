/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  Float32BufferAttribute,
  FogExp2,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Quaternion,
  Raycaster,
  RepeatWrapping,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { dessinerEmbleme } from '@/components/embleme/dessins'
import { paletteDe } from '@/lib/palettes'

export interface OeuvreScene {
  id: string
  annee: number
  titre: string
  souvenir: boolean
  nettete: number | null
  photo: string | null
}

export interface OptionsScene {
  canvas: HTMLCanvasElement
  oeuvres: OeuvreScene[]
  reduireMouvement: boolean
  surSurvol: (id: string | null) => void
  surClic: (id: string) => void
}

const COULEURS = {
  fond: new Color('#0b1020'),
  texte: '#eef0f6',
  texte2: '#a3acc5',
  accent: '#f5c85a',
  surface: '#12182e',
  ligne: '#2a3354',
  etoile: '#cfd6ee',
}

const ANNEE_DEBUT = 2006
const ANNEE_FIN = 2046
const ANNEE_PRESENT = 2026
const LONGUEUR = 260
const SEUIL_FUTUR = (ANNEE_PRESENT + 0.5 - ANNEE_DEBUT) / (ANNEE_FIN - ANNEE_DEBUT)
const PANNEAU_L = 4.6
const PANNEAU_H = 2.875
const AXE_Y = new Vector3(0, 1, 0)
const ZERO = new Vector2(0, 0)

export function anneeVersProgression(annee: number): number {
  return Math.min(1, Math.max(0, (annee - ANNEE_DEBUT) / (ANNEE_FIN - ANNEE_DEBUT)))
}

export function progressionVersAnnee(p: number): number {
  return ANNEE_DEBUT + p * (ANNEE_FIN - ANNEE_DEBUT)
}

function borne(x: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, x))
}

function phase(x: number, debut: number, fin: number): number {
  return borne((x - debut) / (fin - debut))
}

function sortie(x: number): number {
  return 1 - Math.pow(1 - x, 3)
}

function sortieVive(x: number): number {
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)
}

function douce(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function amorti(vitesse: number, dt: number): number {
  return 1 - Math.exp(-vitesse * dt)
}

const VERTEX_TRAINEE = `
attribute float bout;
uniform vec3 uTrainee;
uniform float uProche;
varying float vAlpha;
void main() {
  vec3 p = position + uTrainee * bout;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float d = length(mv.xyz);
  vAlpha = 1.0 - step(0.001, bout);
  vAlpha *= mix(1.0, (1.0 - smoothstep(30.0, 88.0, d)) * smoothstep(3.0, 9.0, d), uProche);
  gl_Position = projectionMatrix * mv;
}
`

const FRAGMENT_TRAINEE = `
uniform vec3 uCouleur;
uniform float uOpacite;
varying float vAlpha;
void main() {
  gl_FragColor = vec4(uCouleur, vAlpha * uOpacite);
  #include <colorspace_fragment>
}
`

const SOUVENIR_ENTETE = `
uniform float uTemps;
uniform float uAnime;
uniform float uForce;
uniform float uGraine;
uniform float uApparition;
`

const SOUVENIR_MAP = `
#ifdef USE_MAP
  float bandeApparition = floor(vMapUv.y * 28.0);
  float seuilApparition = fract(sin(bandeApparition * 17.137 + uGraine * 3.71) * 43758.5453) * 0.8;
  float avanceApparition = (uApparition - seuilApparition) / 0.2;
  if (avanceApparition <= 0.0) discard;
  float glisseApparition = 1.0 - clamp(avanceApparition, 0.0, 1.0);
  float instantSouvenir = mod(floor(uTemps * 11.0), 997.0);
  float rafaleSouvenir = uAnime * step(1.0 - (0.025 + uForce * 0.13), fract(sin(instantSouvenir * 12.9898 + uGraine * 78.233) * 43758.5453));
  float bandeSouvenir = floor(vMapUv.y * 16.0);
  float hasardSouvenir = fract(sin(bandeSouvenir * 39.3468 + instantSouvenir * 11.135 + uGraine) * 24634.6345);
  if (step(0.9, hasardSouvenir) * rafaleSouvenir > 0.5) discard;
  vec2 uvSouvenir = vMapUv;
  uvSouvenir.x += glisseApparition * glisseApparition * glisseApparition * (fract(seuilApparition * 91.7) - 0.5) * 0.9;
  uvSouvenir.x += step(0.5, hasardSouvenir) * rafaleSouvenir * (hasardSouvenir - 0.75) * (0.12 + uForce * 0.22);
  vec4 sampledDiffuseColor = texture2D(map, uvSouvenir);
  float trameSouvenir = step(0.5, fract(vMapUv.y * 72.0));
  float lisibleSouvenir = clamp(1.6 - fwidth(vMapUv.y * 72.0) * 3.0, 0.0, 1.0);
  sampledDiffuseColor.rgb *= 1.0 - trameSouvenir * lisibleSouvenir * uForce * 0.22;
  diffuseColor *= sampledDiffuseColor;
#endif
`

const ROUTE_FRAGMENT = `
#include <map_fragment>
if (vLong > uTrace) discard;
float ecartTete = uTete - vLong;
float comete = step(0.0, ecartTete) * step(ecartTete, 0.045);
float bordTrace = step(uTrace - 0.014, vLong) * step(uTrace, 0.999);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.97, 0.88), max(comete, bordTrace));
`

function couper(ctx: CanvasRenderingContext2D, texte: string, largeur: number, maxLignes: number, etirement: number): string[] {
  const mots = texte.split(' ')
  const lignes: string[] = []
  let ligne = ''
  for (const mot of mots) {
    const essai = ligne ? `${ligne} ${mot}` : mot
    if (ctx.measureText(essai).width * etirement > largeur && ligne) {
      lignes.push(ligne)
      ligne = mot
      if (lignes.length === maxLignes) break
    } else {
      ligne = essai
    }
  }
  if (lignes.length < maxLignes && ligne) lignes.push(ligne)
  return lignes
}

function ecrire(ctx: CanvasRenderingContext2D, texte: string, x: number, y: number, etirement: number, contour = false) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(etirement, 1)
  if (contour) ctx.strokeText(texte, 0, 0)
  else ctx.fillText(texte, 0, 0)
  ctx.restore()
}

const ETIREMENT_ANNEE = 1.42
const ETIREMENT_TEXTE = 1.32

function dessinerPanneau(canvas: HTMLCanvasElement, o: OeuvreScene, photo: HTMLImageElement | null) {
  const l = canvas.width
  const h = canvas.height
  const ctx = canvas.getContext('2d')!
  const palette = paletteDe(o.id)
  ctx.clearRect(0, 0, l, h)
  ctx.fillStyle = o.souvenir ? 'rgba(18,24,46,0.55)' : 'rgba(18,24,46,0.92)'
  ctx.fillRect(0, 0, l, h)

  if (photo) {
    ctx.save()
    ctx.filter = o.souvenir ? 'grayscale(1) contrast(1.12) brightness(0.72)' : 'saturate(0.9) contrast(1.05) brightness(0.9)'
    const echelle = Math.max(l / photo.naturalWidth, h / photo.naturalHeight)
    const pl = photo.naturalWidth * echelle
    const ph = photo.naturalHeight * echelle
    ctx.drawImage(photo, (l - pl) / 2, (h - ph) / 2, pl, ph)
    ctx.restore()
    ctx.save()
    ctx.globalCompositeOperation = 'color'
    ctx.globalAlpha = o.souvenir ? 0.6 : 0.18
    ctx.fillStyle = palette.principale
    ctx.fillRect(0, 0, l, h)
    ctx.restore()
    const bas = ctx.createLinearGradient(0, h, 0, h * 0.3)
    bas.addColorStop(0, 'rgba(11,16,32,0.97)')
    bas.addColorStop(0.42, 'rgba(11,16,32,0.82)')
    bas.addColorStop(1, 'rgba(11,16,32,0)')
    ctx.fillStyle = bas
    ctx.fillRect(0, 0, l, h)

    ctx.lineWidth = 4
    ctx.strokeStyle = o.souvenir ? palette.principale : palette.compagne
    if (o.souvenir) ctx.setLineDash([14, 12])
    ctx.strokeRect(6, 6, l - 12, h - 12)
    ctx.setLineDash([])

    ctx.save()
    ctx.translate(l - 36 - 120, 30)
    dessinerEmbleme(ctx, { id: o.id, t: 0.6, palette, souvenir: o.souvenir, nettete: o.nettete, taille: 120 })
    ctx.restore()

    ctx.textBaseline = 'top'
    ctx.font = '600 24px "Archivo Variable", sans-serif'
    const statut = o.souvenir ? 'Souvenir du futur' : 'Fait vérifié'
    const largeurStatut = ctx.measureText(statut).width * ETIREMENT_TEXTE + 32
    ctx.fillStyle = 'rgba(11,16,32,0.78)'
    ctx.fillRect(36, 36, largeurStatut, 44)
    ctx.fillStyle = o.souvenir ? palette.texte : COULEURS.texte
    ecrire(ctx, statut, 52, 46, ETIREMENT_TEXTE)

    ctx.font = '800 92px "Archivo Variable", sans-serif'
    if (o.souvenir) {
      ctx.lineWidth = 3
      ctx.strokeStyle = palette.principale
      ecrire(ctx, String(o.annee), 40, h - 214, ETIREMENT_ANNEE, true)
    } else {
      ctx.fillStyle = palette.principale
      ecrire(ctx, String(o.annee), 40, h - 214, ETIREMENT_ANNEE)
    }
    ctx.font = '650 36px "Archivo Variable", sans-serif'
    ctx.fillStyle = COULEURS.texte
    couper(ctx, o.titre, l - 80, 2, ETIREMENT_TEXTE).forEach((ligne, i) => ecrire(ctx, ligne, 40, h - 108 + i * 44, ETIREMENT_TEXTE))
    return
  }

  ctx.lineWidth = 4
  ctx.strokeStyle = o.souvenir ? palette.principale : palette.compagne
  if (o.souvenir) ctx.setLineDash([14, 12])
  ctx.strokeRect(6, 6, l - 12, h - 12)
  ctx.setLineDash([])

  ctx.save()
  ctx.translate(l - 44 - 190, 26)
  dessinerEmbleme(ctx, { id: o.id, t: 0.6, palette, souvenir: o.souvenir, nettete: o.nettete, taille: 190 })
  ctx.restore()

  ctx.textBaseline = 'top'
  ctx.font = '800 116px "Archivo Variable", sans-serif'
  if (o.souvenir) {
    ctx.lineWidth = 3
    ctx.strokeStyle = palette.principale
    ecrire(ctx, String(o.annee), 44, 48, ETIREMENT_ANNEE, true)
  } else {
    ctx.fillStyle = palette.principale
    ecrire(ctx, String(o.annee), 44, 48, ETIREMENT_ANNEE)
  }

  ctx.font = '650 40px "Archivo Variable", sans-serif'
  ctx.fillStyle = COULEURS.texte
  couper(ctx, o.titre, l - 88, 3, ETIREMENT_TEXTE).forEach((ligne, i) => ecrire(ctx, ligne, 44, 226 + i * 52, ETIREMENT_TEXTE))

  ctx.font = '500 26px "Archivo Variable", sans-serif'
  ctx.fillStyle = o.souvenir ? palette.texte : COULEURS.texte2
  ecrire(ctx, o.souvenir ? 'Souvenir du futur' : 'Fait vérifié', 44, h - 60, ETIREMENT_TEXTE)
}

function texturePanneau(o: OeuvreScene): { texture: CanvasTexture; canvas: HTMLCanvasElement } {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 480
  dessinerPanneau(canvas, o, null)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  if (o.souvenir) texture.wrapS = RepeatWrapping
  return { texture, canvas }
}

function geometrieContour(l: number, h: number): { geometrie: BufferGeometry; segments: number } {
  const coins = [new Vector2(0, -h / 2), new Vector2(-l / 2, -h / 2), new Vector2(-l / 2, h / 2), new Vector2(0, h / 2)]
  const points: Vector2[] = [coins[0].clone()]
  for (let c = 0; c < 3; c++) {
    const n = Math.max(2, Math.round(coins[c].distanceTo(coins[c + 1]) / 0.2))
    for (let k = 1; k <= n; k++) points.push(coins[c].clone().lerp(coins[c + 1], k / n))
  }
  const positions: number[] = []
  const distances: number[] = []
  let cumul = 0
  for (let k = 0; k < points.length - 1; k++) {
    const a = points[k]
    const b = points[k + 1]
    const d = a.distanceTo(b)
    positions.push(a.x, a.y, 0, b.x, b.y, 0, -a.x, a.y, 0, -b.x, b.y, 0)
    distances.push(cumul, cumul + d, cumul, cumul + d)
    cumul += d
  }
  const geometrie = new BufferGeometry()
  geometrie.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometrie.setAttribute('lineDistance', new Float32BufferAttribute(distances, 1))
  return { geometrie, segments: points.length - 1 }
}

interface Vitrine {
  id: string
  groupe: Group
  pied: Group
  support: Group
  volet: Group
  panneau: Mesh
  cadre: Mesh
  contour: LineSegments
  segments: number
  couleur: Color
  oeuvre: OeuvreScene
  canvas: HTMLCanvasElement
  texture: CanvasTexture
  progression: number
  photo: 'attente' | 'chargement' | 'prete'
  base: Vector3
  souvenir: boolean
  opacite: number
  decalage: number
  revele: number
  survol: number
  dansRoute: boolean
  apparition: { value: number } | null
}

interface Pointille {
  position: Vector3
  rotation: Quaternion
  q: number
}

export class SceneCouloir {
  private readonly renderer: WebGLRenderer
  private readonly scene = new Scene()
  private readonly camera = new PerspectiveCamera(52, 1, 0.1, 600)
  private readonly chemin: CatmullRomCurve3
  private readonly vitrines = new Map<string, Vitrine>()
  private readonly raycaster = new Raycaster()
  private readonly pointeur = new Vector2(10, 10)
  private readonly visePointeur = new Vector2(0, 0)
  private readonly parallaxe = new Vector2(0, 0)
  private readonly etoiles: Points
  private readonly trainees: LineSegments
  private readonly poussiere: LineSegments
  private readonly options: OptionsScene
  private readonly brouillard: FogExp2
  private readonly tubePasse: Mesh
  private readonly pointilles: InstancedMesh
  private readonly pointillesBase: Pointille[]
  private readonly grille: LineSegments
  private readonly porte: Group
  private readonly anneau: Mesh
  private readonly graduations: LineSegments
  private readonly balayage: Group
  private readonly ondes: Mesh[]
  private readonly cibles: Mesh[] = []
  private readonly uTemps = { value: 0 }
  private readonly uAnime = { value: 1 }
  private readonly routeTrace = { value: 0 }
  private readonly routeTete = { value: -1 }
  private readonly accent = new Color(COULEURS.accent)
  private readonly blanc = new Color('#fff8e6')
  private readonly vitesse = new Vector3()
  private readonly posPrec = new Vector3()
  private readonly tmp = {
    pos: new Vector3(),
    regard: new Vector3(),
    base: new Vector3(),
    vitesse: new Vector3(),
    trainee: new Vector3(),
    matrice: new Matrix4(),
    echelle: new Vector3(),
    couleur: new Color(),
  }
  private route: Group | null = null
  private routeReperes: LineSegments | null = null
  private routeIds: string[] = []
  private routeEtapes: number[] = []
  private routeDebut = 0
  private survole: string | null = null
  private cible = 0
  private affichee = 0
  private actif = true
  private boucleId = 0
  private temps = 0
  private recul = 17
  private hauteur = 4.2
  private visee = 3
  private fovBase = 52
  private densiteBase = 0.022
  private allure = 0
  private elan = 0
  private roulis = 0
  private lacetPrec = 0
  private premier = true
  private souris = false
  private front = 0
  private intro: boolean | null = null
  private futur = 0
  private etatFutur = 0
  private eclat = 0
  private chasse = false
  private passage: { debut: number; versFutur: boolean } | null = null
  private dernier = performance.now()
  private detruite = false

  constructor(options: OptionsScene) {
    this.options = options
    this.renderer = new WebGLRenderer({ canvas: options.canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    this.renderer.setClearColor(COULEURS.fond)
    this.brouillard = new FogExp2(COULEURS.fond.getHex(), 0.022)
    this.scene.fog = this.brouillard

    const points: Vector3[] = []
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      points.push(new Vector3(Math.sin(t * Math.PI * 2.2) * 9, 0, -t * LONGUEUR))
    }
    this.chemin = new CatmullRomCurve3(points)

    this.scene.add(new AmbientLight('#8090c0', 0.9))
    const lumiere = new DirectionalLight('#ffe7b0', 1.4)
    lumiere.position.set(10, 20, 10)
    this.scene.add(lumiere)

    const sol = this.ajouterSol()
    this.tubePasse = sol.tube
    this.pointilles = sol.pointilles
    this.pointillesBase = sol.base
    this.grille = sol.grille

    const porte = this.ajouterPorteAujourdhui()
    this.porte = porte.porte
    this.anneau = porte.anneau
    this.graduations = porte.graduations
    this.balayage = porte.balayage
    this.ondes = porte.ondes

    this.ajouterVitrines()
    const ciel = this.creerEtoiles()
    this.etoiles = ciel.points
    this.trainees = ciel.trainees
    this.scene.add(this.etoiles)
    this.poussiere = this.creerPoussiere()

    options.canvas.addEventListener('pointermove', this.surMouvement)
    options.canvas.addEventListener('pointerleave', this.surSortie)
    options.canvas.addEventListener('click', this.surClicCanvas)
    window.addEventListener('pointermove', this.surMouvementFenetre, { passive: true })
    this.boucleId = requestAnimationFrame(this.boucle)
  }

  private pointChemin(p: number): Vector3 {
    return this.chemin.getPointAt(Math.min(1, Math.max(0, p)))
  }

  private ajouterSol() {
    const tube = new Mesh(
      new TubeGeometry(
        new CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => this.pointChemin((i / 40) * 0.5))),
        200,
        0.07,
        6,
        false,
      ),
      new MeshBasicMaterial({ color: COULEURS.texte }),
    )
    this.scene.add(tube)

    const pas = 0.5 / LONGUEUR
    const n = Math.floor(0.5 / (pas * 2.2))
    const pointilles = new InstancedMesh(new BoxGeometry(0.1, 0.03, 0.55), new MeshBasicMaterial({ color: '#ffffff' }), n)
    const temp = new Object3D()
    const base: Pointille[] = []
    for (let i = 0; i < n; i++) {
      const q = 0.5 + (i / n) * 0.5
      temp.position.copy(this.pointChemin(q))
      temp.lookAt(this.pointChemin(q + 0.002))
      temp.updateMatrix()
      pointilles.setMatrixAt(i, temp.matrix)
      pointilles.setColorAt(i, this.accent)
      base.push({ position: temp.position.clone(), rotation: temp.quaternion.clone(), q })
    }
    this.scene.add(pointilles)

    const sommets: number[] = []
    const distances: number[] = []
    for (let i = 0; i <= 80; i++) {
      const p = this.pointChemin(i / 80)
      sommets.push(p.x - 16, -0.02, p.z, p.x + 16, -0.02, p.z)
      distances.push(0, 32)
    }
    const geometrie = new BufferGeometry()
    geometrie.setAttribute('position', new Float32BufferAttribute(sommets, 3))
    geometrie.setAttribute('lineDistance', new Float32BufferAttribute(distances, 1))
    const grille = new LineSegments(
      geometrie,
      new LineDashedMaterial({ color: COULEURS.ligne, transparent: true, opacity: 0.6, dashSize: 0.9, gapSize: 0 }),
    )
    this.scene.add(grille)
    return { tube, pointilles, base, grille }
  }

  private ajouterPorteAujourdhui() {
    const p = this.pointChemin(anneeVersProgression(ANNEE_PRESENT))
    const suivant = this.pointChemin(anneeVersProgression(ANNEE_PRESENT) + 0.01)
    const porte = new Group()
    porte.position.set(p.x, 4.2, p.z)
    porte.lookAt(suivant.x, 4.2, suivant.z)

    const anneau = new Mesh(
      new TorusGeometry(7.5, 0.09, 12, 128),
      new MeshBasicMaterial({ color: COULEURS.accent, transparent: true, opacity: 0.9 }),
    )
    porte.add(anneau)

    const traits: number[] = []
    for (let k = 0; k < 80; k++) {
      const a = (k / 80) * Math.PI * 2
      const long = k % 10 === 0 ? 1.15 : k % 2 === 0 ? 0.5 : 0.26
      const r = 7.95
      traits.push(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(a) * (r + long), Math.sin(a) * (r + long), 0)
    }
    const geometrie = new BufferGeometry()
    geometrie.setAttribute('position', new Float32BufferAttribute(traits, 3))
    const graduations = new LineSegments(geometrie, new LineBasicMaterial({ color: COULEURS.accent, transparent: true, opacity: 0.3 }))
    porte.add(graduations)

    const balayage = new Group()
    const arc = new RingGeometry(7.64, 7.76, 48, 1, 0, 0.85)
    for (const angle of [0, Math.PI]) {
      const m = new Mesh(
        arc,
        new MeshBasicMaterial({ color: COULEURS.texte, transparent: true, opacity: 0.5, side: DoubleSide, depthWrite: false }),
      )
      m.rotation.z = angle
      balayage.add(m)
    }
    porte.add(balayage)

    const onde = new RingGeometry(7.44, 7.56, 160)
    const ondes = Array.from({ length: 6 }, (_, k) => {
      const m = new Mesh(
        onde,
        new MeshBasicMaterial({
          color: k % 2 === 0 ? COULEURS.accent : COULEURS.texte,
          transparent: true,
          opacity: 0,
          side: DoubleSide,
          depthWrite: false,
          fog: false,
        }),
      )
      m.visible = false
      porte.add(m)
      return m
    })

    this.scene.add(porte)
    return { porte, anneau, graduations, balayage, ondes }
  }

  private brouiller(materiau: MeshBasicMaterial, force: number, graine: number): { value: number } {
    const uForce = { value: force }
    const uApparition = { value: 0 }
    const uGraine = { value: graine * 7.31 + 1.7 }
    const uTemps = this.uTemps
    const uAnime = this.uAnime
    materiau.onBeforeCompile = (shader) => {
      shader.uniforms.uTemps = uTemps
      shader.uniforms.uAnime = uAnime
      shader.uniforms.uForce = uForce
      shader.uniforms.uGraine = uGraine
      shader.uniforms.uApparition = uApparition
      shader.fragmentShader = SOUVENIR_ENTETE + shader.fragmentShader.replace('#include <map_fragment>', SOUVENIR_MAP)
    }
    return uApparition
  }

  private ajouterVitrines() {
    const parAnnee = new Map<number, number>()
    const plan = new PlaneGeometry(PANNEAU_L, PANNEAU_H)
    const planCadre = new PlaneGeometry(4.95, 3.2)
    const socle = new BoxGeometry(2, 1.6, 2)
    const aretesSocle = new EdgesGeometry(socle)
    this.options.oeuvres.forEach((o, i) => {
      const rang = parAnnee.get(o.annee) ?? 0
      parAnnee.set(o.annee, rang + 1)
      const p = anneeVersProgression(o.annee) + rang * 0.008
      const centre = this.pointChemin(p)
      const tangente = this.chemin.getTangentAt(Math.min(1, p)).normalize()
      const cote = new Vector3(-tangente.z, 0, tangente.x).multiplyScalar(i % 2 === 0 ? 6.2 : -6.2)
      const base = centre.clone().add(cote)
      const palette = paletteDe(o.id)

      const groupe = new Group()
      groupe.position.copy(base)
      const vise = centre.clone().addScaledVector(tangente, -9)
      groupe.lookAt(vise.x, base.y, vise.z)

      const pied = new Group()
      if (!o.souvenir) {
        const bloc = new Mesh(socle, new MeshStandardMaterial({ color: COULEURS.surface, roughness: 0.6, metalness: 0.2 }))
        bloc.position.y = 0.8
        pied.add(bloc)
        const aretes = new LineSegments(aretesSocle, new LineBasicMaterial({ color: COULEURS.texte2 }))
        aretes.position.y = 0.8
        pied.add(aretes)
      }
      groupe.add(pied)

      const support = new Group()
      support.position.y = 3.6
      groupe.add(support)
      const volet = new Group()
      support.add(volet)

      const opacite = o.souvenir ? 0.35 + ((o.nettete ?? 50) / 100) * 0.6 : 1
      const { texture, canvas } = texturePanneau(o)
      const materiau = new MeshBasicMaterial({ map: texture, transparent: true, opacity: opacite, side: DoubleSide, depthWrite: false })
      const apparition = o.souvenir ? this.brouiller(materiau, 1 - (o.nettete ?? 50) / 100, i) : null
      const panneau = new Mesh(plan, materiau)
      panneau.userData.id = o.id
      volet.add(panneau)

      const cadre = new Mesh(
        planCadre,
        new MeshBasicMaterial({ color: COULEURS.accent, transparent: true, opacity: 0, side: DoubleSide, depthWrite: false }),
      )
      cadre.position.z = -0.02
      cadre.visible = false
      volet.add(cadre)

      const couleur = new Color(o.souvenir ? palette.principale : palette.compagne)
      const { geometrie, segments } = geometrieContour(PANNEAU_L + 0.34, PANNEAU_H + 0.34)
      const contour = new LineSegments(
        geometrie,
        new LineDashedMaterial({
          color: couleur,
          transparent: true,
          opacity: 0.55,
          dashSize: o.souvenir ? 0.2 : 1,
          gapSize: o.souvenir ? 0.14 : 0,
          depthWrite: false,
        }),
      )
      contour.position.z = 0.012
      contour.geometry.setDrawRange(0, 0)
      support.add(contour)

      support.visible = false
      pied.visible = false
      this.scene.add(groupe)
      this.vitrines.set(o.id, {
        id: o.id,
        groupe,
        pied,
        support,
        volet,
        panneau,
        cadre,
        contour,
        segments,
        couleur,
        base,
        souvenir: o.souvenir,
        oeuvre: o,
        canvas,
        texture,
        progression: p,
        photo: o.photo ? 'attente' : 'prete',
        opacite,
        decalage: (i % 2) * 0.02 + rang * 0.008,
        revele: 0,
        survol: 0,
        dansRoute: false,
        apparition,
      })
    })
  }

  private materiauTrainee(couleur: string, proche: number): ShaderMaterial {
    return new ShaderMaterial({
      uniforms: {
        uTrainee: { value: new Vector3() },
        uProche: { value: proche },
        uCouleur: { value: new Color(couleur) },
        uOpacite: { value: 0 },
      },
      vertexShader: VERTEX_TRAINEE,
      fragmentShader: FRAGMENT_TRAINEE,
      transparent: true,
      depthWrite: false,
    })
  }

  private creerEtoiles(): { points: Points; trainees: LineSegments } {
    const n = 900
    const positions = new Float32Array(n * 3)
    const sommets = new Float32Array(n * 6)
    const bouts = new Float32Array(n * 2)
    for (let i = 0; i < n; i++) {
      const r = 180 + Math.random() * 120
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI * 0.45
      const x = r * Math.sin(phi) * Math.cos(theta)
      const y = r * Math.cos(phi) * 0.6 + 10
      const z = r * Math.sin(phi) * Math.sin(theta) - LONGUEUR / 2
      positions.set([x, y, z], i * 3)
      sommets.set([x, y, z, x, y, z], i * 6)
      bouts[i * 2 + 1] = 0.6 + Math.random() * 0.8
    }
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    const points = new Points(geo, new PointsMaterial({ color: COULEURS.etoile, size: 0.6, transparent: true, opacity: 0.7, fog: false }))

    const geoTrainees = new BufferGeometry()
    geoTrainees.setAttribute('position', new Float32BufferAttribute(sommets, 3))
    geoTrainees.setAttribute('bout', new Float32BufferAttribute(bouts, 1))
    const trainees = new LineSegments(geoTrainees, this.materiauTrainee(COULEURS.etoile, 0))
    trainees.frustumCulled = false
    points.add(trainees)
    return { points, trainees }
  }

  private creerPoussiere(): LineSegments {
    const n = 640
    const sommets = new Float32Array(n * 6)
    const bouts = new Float32Array(n * 2)
    for (let i = 0; i < n; i++) {
      const q = Math.random() * 1.1 - 0.05
      const c = this.pointChemin(q)
      const z = c.z - (q < 0 ? q : q > 1 ? q - 1 : 0) * LONGUEUR
      const theta = Math.random() * Math.PI
      const r = 10 + Math.random() * 32
      const x = c.x + Math.cos(theta) * r
      const y = 0.6 + Math.sin(theta) * r * 0.75
      sommets.set([x, y, z, x, y, z], i * 6)
      bouts[i * 2 + 1] = 0.6 + Math.random() * 0.8
    }
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(sommets, 3))
    geo.setAttribute('bout', new Float32BufferAttribute(bouts, 1))
    const lignes = new LineSegments(geo, this.materiauTrainee(COULEURS.texte2, 1))
    lignes.frustumCulled = false
    this.scene.add(lignes)
    return lignes
  }

  private materiauRoute(): MeshBasicMaterial {
    const materiau = new MeshBasicMaterial({ color: COULEURS.accent, transparent: true, opacity: 0.95 })
    const trace = this.routeTrace
    const tete = this.routeTete
    materiau.onBeforeCompile = (shader) => {
      shader.uniforms.uTrace = trace
      shader.uniforms.uTete = tete
      shader.vertexShader = 'varying float vLong;\n' + shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvLong = uv.x;')
      shader.fragmentShader =
        'varying float vLong;\nuniform float uTrace;\nuniform float uTete;\n' +
        shader.fragmentShader.replace('#include <map_fragment>', ROUTE_FRAGMENT)
    }
    return materiau
  }

  setProgression(p: number) {
    this.cible = Math.min(1, Math.max(0, p))
    if (this.options.reduireMouvement) this.affichee = this.cible
  }

  setMouvement(actif: boolean) {
    this.options.reduireMouvement = !actif
  }

  setActif(actif: boolean) {
    if (actif === this.actif) return
    this.actif = actif
    if (actif) {
      this.dernier = performance.now()
      this.premier = true
      this.boucle()
    } else {
      cancelAnimationFrame(this.boucleId)
    }
  }

  setRoute(ids: string[]) {
    this.routeIds = ids.filter((id) => this.vitrines.has(id))
    if (this.route) {
      this.scene.remove(this.route)
      this.route.traverse((objet) => {
        const m = objet as Mesh
        m.geometry?.dispose()
        ;(m.material as Material | undefined)?.dispose()
      })
      this.route = null
      this.routeReperes = null
    }
    for (const v of this.vitrines.values()) v.dansRoute = this.routeIds.includes(v.id)
    this.routeEtapes = []
    if (this.routeIds.length === 0) return

    const groupe = new Group()
    const points = this.routeIds.map((id) => this.vitrines.get(id)!.base.clone().setY(0.25))
    this.routeEtapes = points.map(() => 0)
    if (points.length >= 2) {
      const courbe = new CatmullRomCurve3(points)
      const longueurs = courbe.getLengths(200)
      const total = longueurs[200] || 1
      this.routeEtapes = points.map((_, k) => longueurs[Math.round((k / (points.length - 1)) * 200)] / total)
      groupe.add(new Mesh(new TubeGeometry(courbe, Math.max(64, points.length * 32), 0.11, 8, false), this.materiauRoute()))
    }

    const sommets: number[] = []
    const coin = new Vector3()
    const coins = [
      [-1.45, -1.45],
      [1.45, -1.45],
      [1.45, 1.45],
      [-1.45, 1.45],
    ]
    for (const id of this.routeIds) {
      const v = this.vitrines.get(id)!
      v.groupe.updateMatrixWorld(true)
      const monde = coins.map(([x, z]) => v.groupe.localToWorld(coin.set(x, 0.04, z)).toArray())
      for (let k = 0; k < 4; k++) sommets.push(...monde[k], ...monde[(k + 1) % 4])
    }
    const geometrie = new BufferGeometry()
    geometrie.setAttribute('position', new Float32BufferAttribute(sommets, 3))
    this.routeReperes = new LineSegments(geometrie, new LineBasicMaterial({ color: COULEURS.accent, transparent: true, opacity: 0.9 }))
    this.routeReperes.geometry.setDrawRange(0, 0)
    groupe.add(this.routeReperes)

    this.route = groupe
    this.scene.add(groupe)
    this.routeDebut = this.temps
    this.routeTrace.value = this.options.reduireMouvement ? 1 : 0
  }

  redimensionner(largeur: number, hauteur: number) {
    this.renderer.setSize(largeur, hauteur, false)
    const aspect = largeur / hauteur
    this.camera.aspect = aspect
    this.fovBase = aspect < 0.8 ? 70 : aspect < 1.2 ? 62 : 52
    this.camera.fov = this.fovBase + this.elan
    this.recul = aspect < 0.8 ? 25 : aspect < 1.2 ? 20 : 17
    this.hauteur = aspect < 0.8 ? 7.5 : 4.2
    this.visee = aspect < 0.8 ? -2.5 : 3
    this.densiteBase = aspect < 0.8 ? 0.016 : 0.022
    this.brouillard.density = this.densiteBase * (1 + 0.3 * this.futur)
    this.premier = true
    this.camera.updateProjectionMatrix()
  }

  private surMouvement = (e: PointerEvent) => {
    const r = this.options.canvas.getBoundingClientRect()
    this.pointeur.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
  }

  private surMouvementFenetre = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') {
      this.souris = false
      return
    }
    const r = this.options.canvas.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 2 - 1
    const y = -((e.clientY - r.top) / r.height) * 2 + 1
    this.souris = Math.abs(x) <= 1 && Math.abs(y) <= 1
    this.visePointeur.set(borne(x, -1, 1), borne(y, -1, 1))
  }

  private surSortie = () => {
    this.pointeur.set(10, 10)
  }

  private surClicCanvas = () => {
    if (this.survole) this.options.surClic(this.survole)
  }

  private detecterSurvol() {
    this.raycaster.setFromCamera(this.pointeur, this.camera)
    this.cibles.length = 0
    for (const v of this.vitrines.values()) if (v.revele > 0.6) this.cibles.push(v.panneau)
    const touches = this.raycaster.intersectObjects(this.cibles, false)
    const id = (touches[0]?.object.userData.id as string | undefined) ?? null
    if (id !== this.survole) {
      this.survole = id
      this.options.canvas.style.cursor = id ? 'pointer' : 'grab'
      this.options.surSurvol(id)
    }
  }

  private chargerPhoto(v: Vitrine) {
    if (!v.oeuvre.photo) return
    v.photo = 'chargement'
    const image = new Image()
    image.decoding = 'async'
    image.src = v.oeuvre.photo
    image
      .decode()
      .then(() => {
        if (this.detruite) return
        dessinerPanneau(v.canvas, v.oeuvre, image)
        v.texture.needsUpdate = true
        v.photo = 'prete'
      })
      .catch(() => {
        v.photo = 'prete'
      })
  }

  private animerCamera(p: number, dt: number, calme: boolean) {
    const t = this.tmp
    this.chemin.getPointAt(borne(p), t.pos)
    this.chemin.getPointAt(borne(p + 0.06), t.regard)
    t.base.set(t.pos.x * 0.85, this.hauteur, t.pos.z + this.recul)
    const lacet = Math.atan2(t.regard.x - t.base.x, t.base.z - t.regard.z)

    if (this.premier) {
      this.posPrec.copy(t.base)
      this.lacetPrec = lacet
      this.premier = false
    }
    if (dt > 0) t.vitesse.subVectors(t.base, this.posPrec).divideScalar(dt)
    else t.vitesse.set(0, 0, 0)
    const rotationLacet = dt > 0 ? (lacet - this.lacetPrec) / dt : 0
    this.posPrec.copy(t.base)
    this.lacetPrec = lacet

    if (calme) {
      this.vitesse.set(0, 0, 0)
      this.allure = 0
      this.roulis = 0
      this.elan = 0
      this.parallaxe.set(0, 0)
    } else {
      this.vitesse.lerp(t.vitesse, amorti(9, dt))
      this.allure = phase(this.vitesse.length(), 16, 230)
      this.roulis += (borne(-rotationLacet * 0.3, -0.1, 0.1) - this.roulis) * amorti(4, dt)
      this.elan += (this.allure * 9 - this.elan) * amorti(5, dt)
      this.parallaxe.lerp(this.souris ? this.visePointeur : ZERO, amorti(2.5, dt))
    }

    const grue = calme || !this.intro ? 0 : 1 - douce(phase(this.temps, 0.15, 3.1))
    const flottement = calme ? 0 : Math.sin(this.temps * 0.6) * 0.15
    this.camera.position.set(
      t.base.x + this.parallaxe.x * 1.6,
      t.base.y + flottement + this.parallaxe.y * 0.7 + grue * 11,
      t.base.z + grue * 18,
    )
    this.camera.lookAt(t.regard.x + this.parallaxe.x * 0.5, this.visee + this.parallaxe.y * 0.3 - grue * 2, t.regard.z)
    this.camera.rotateZ(this.roulis)

    const fov = this.fovBase + this.elan
    if (Math.abs(fov - this.camera.fov) > 0.01) {
      this.camera.fov = fov
      this.camera.updateProjectionMatrix()
    }

    const etoiles = (this.trainees.material as ShaderMaterial).uniforms
    t.trainee.copy(this.vitesse).applyAxisAngle(AXE_Y, -this.etoiles.rotation.y).multiplyScalar(0.32).clampLength(0, 120)
    ;(etoiles.uTrainee.value as Vector3).copy(t.trainee)
    etoiles.uOpacite.value = this.allure * 0.8
    const poussiere = (this.poussiere.material as ShaderMaterial).uniforms
    ;(poussiere.uTrainee.value as Vector3).copy(this.vitesse).multiplyScalar(0.055).clampLength(0, 16)
    poussiere.uOpacite.value = this.allure * 0.75
    this.trainees.visible = this.allure > 0.002
    this.poussiere.visible = this.allure > 0.002
  }

  private pulserPointilles(front: number, force: number) {
    const m = this.tmp.matrice
    const e = this.tmp.echelle
    const c = this.tmp.couleur
    this.pointillesBase.forEach((b, i) => {
      const intensite = force * Math.max(0, 1 - Math.abs(b.q - front) / 0.03)
      e.set(1 + intensite * 1.8, 1 + intensite * 4, 1 + intensite * 0.4)
      m.compose(b.position, b.rotation, e)
      this.pointilles.setMatrixAt(i, m)
      c.copy(this.accent).lerp(this.blanc, intensite)
      this.pointilles.setColorAt(i, c)
    })
    this.pointilles.instanceMatrix.needsUpdate = true
    if (this.pointilles.instanceColor) this.pointilles.instanceColor.needsUpdate = true
    this.chasse = force > 0
  }

  private animerMonde(p: number, dt: number, calme: boolean) {
    const introFront = calme || !this.intro ? 2 : douce(phase(this.temps, 0.1, 2.7)) * 1.14 - 0.03
    this.front = Math.max(introFront, this.affichee > 0.012 ? p + 0.25 : -1)
    this.tubePasse.geometry.setDrawRange(0, Math.round(borne(this.front / 0.5) * 200) * 36)
    this.pointilles.count = Math.round(borne((this.front - 0.5) / 0.5) * this.pointillesBase.length)
    this.grille.geometry.setDrawRange(0, 2 * Math.min(81, Math.max(0, Math.floor(this.front * 80) + 1)))

    const futurCible = this.affichee >= SEUIL_FUTUR ? 1 : 0
    if (futurCible !== this.etatFutur) {
      this.etatFutur = futurCible
      if (!calme) {
        this.passage = { debut: this.temps, versFutur: futurCible === 1 }
        this.eclat = 1
      }
    }
    this.futur = calme ? futurCible : this.futur + (futurCible - this.futur) * amorti(2.2, dt)
    this.brouillard.density = this.densiteBase * (1 + 0.3 * this.futur)
    const grille = this.grille.material as LineDashedMaterial
    grille.gapSize = 0.62 * this.futur
    grille.opacity = 0.6 - 0.18 * this.futur
    ;(this.etoiles.material as PointsMaterial).opacity = 0.7 - 0.22 * this.futur
    if (!calme) this.etoiles.rotation.y += dt * 0.004

    this.eclat = calme ? 0 : this.eclat * Math.exp(-3.2 * dt)
    this.porte.scale.setScalar(Math.max(0.001, sortie(phase(this.front, 0.44, 0.52))))
    const anneau = this.anneau.material as MeshBasicMaterial
    anneau.color.copy(this.accent).lerp(this.blanc, this.eclat * 0.9)
    this.anneau.scale.setScalar(1 + this.eclat * 0.05)
    const proche = 1 - phase(Math.abs(this.affichee - 0.5), 0.02, 0.14)
    ;(this.graduations.material as LineBasicMaterial).opacity = Math.min(1, 0.22 + 0.45 * proche + 0.33 * this.eclat)
    if (!calme) this.balayage.rotation.z += dt * 0.5
    for (const arc of this.balayage.children) ((arc as Mesh).material as MeshBasicMaterial).opacity = 0.2 + 0.5 * proche

    if (this.passage && !calme) {
      const ecoule = this.temps - this.passage.debut
      const versFutur = this.passage.versFutur
      let encore = false
      this.ondes.forEach((onde, k) => {
        const materiau = onde.material as MeshBasicMaterial
        const t = (ecoule - (k === 0 ? 0 : 0.05 + (k - 1) * 0.13)) / (k === 0 ? 0.8 : 1.7)
        if (t < 0 || t >= 1) {
          onde.visible = false
          if (t < 0) encore = true
          return
        }
        encore = true
        onde.visible = true
        if (k === 0) {
          const u = versFutur ? sortie(t) : 1 - t * t
          onde.scale.setScalar(1 + u * 0.9)
          onde.position.z = 0
          materiau.opacity = versFutur ? Math.pow(1 - t, 1.5) : phase(t, 0, 0.3) * (1 - phase(t, 0.85, 1))
          return
        }
        const u = versFutur ? sortie(t) : 1 - t * t * t
        onde.scale.setScalar(1 + u * 0.35)
        onde.position.z = u * 72
        materiau.opacity = versFutur ? 0.95 * Math.pow(1 - t, 1.1) : 0.95 * phase(t, 0, 0.25) * (1 - phase(t, 0.9, 1))
      })
      const tc = ecoule / 1.75
      if (tc < 1) {
        encore = true
        this.pulserPointilles(versFutur ? 0.5 + sortie(tc) * 0.28 : 0.78 - sortie(tc) * 0.28, 1 - phase(tc, 0.8, 1))
      } else if (this.chasse) {
        this.pulserPointilles(-1, 0)
      }
      if (!encore) this.passage = null
    } else if (this.passage || this.chasse) {
      for (const onde of this.ondes) onde.visible = false
      if (this.chasse) this.pulserPointilles(-1, 0)
      this.passage = null
    }
  }

  private animerVitrines(p: number, dt: number, calme: boolean) {
    for (const v of this.vitrines.values()) {
      const avance = v.progression - p
      const ouvert = avance < 0.155 + v.decalage && v.progression <= this.front
      if (calme) v.revele = 1
      else if (ouvert) v.revele = Math.min(1, v.revele + dt / 1.05)
      else v.revele = Math.max(0, v.revele - dt / 0.55)
      const r = v.revele
      const visible = r > 0.001
      v.support.visible = visible
      v.pied.visible = visible
      v.pied.scale.y = Math.max(0.001, sortie(phase(r, 0, 0.42)))
      v.contour.geometry.setDrawRange(0, 4 * Math.round(sortie(phase(r, 0.04, 0.5)) * v.segments))
      if (v.apparition) {
        v.apparition.value = phase(r, 0.2, 1)
        v.volet.scale.y = 1
      } else {
        v.volet.scale.y = Math.max(0.004, sortieVive(phase(r, 0.32, 1)))
      }
      const apparition = phase(r, v.apparition ? 0.15 : 0.3, v.apparition ? 0.3 : 0.5)
      ;(v.panneau.material as MeshBasicMaterial).opacity = v.opacite * apparition
      v.cadre.visible = v.dansRoute && visible
      ;(v.cadre.material as MeshBasicMaterial).opacity = 0.85 * apparition

      const survolCible = v.id === this.survole ? 1 : 0
      v.survol = calme ? survolCible : v.survol + (survolCible - v.survol) * amorti(12, dt)
      const h = v.survol
      v.support.position.set(0, 3.6 + h * 0.1, h * 0.35)
      v.support.scale.setScalar(1 + h * 0.08)
      const contour = v.contour.material as LineDashedMaterial
      contour.color.copy(v.couleur).lerp(this.accent, Math.max(h, v.dansRoute ? 1 : 0))
      contour.opacity = 0.55 + 0.45 * Math.max(h, v.dansRoute ? 0.6 : 0)

      if (v.photo === 'attente' && Math.abs(v.progression - this.affichee) < 0.22) this.chargerPhoto(v)
    }
  }

  private animerRoute(calme: boolean) {
    if (!this.route) return
    const ecoule = this.temps - this.routeDebut
    const trace = calme ? 1 : sortie(phase(ecoule, 0.1, 1.9))
    this.routeTrace.value = trace
    this.routeTete.value = calme || trace < 1 ? -1 : ((ecoule - 1.9) * 0.13) % 1.15 - 0.05
    if (this.routeReperes) {
      const atteints = this.routeEtapes.filter((e) => e <= trace + 0.002).length
      this.routeReperes.geometry.setDrawRange(0, atteints * 8)
    }
  }

  private boucle = () => {
    if (!this.actif) return
    this.boucleId = requestAnimationFrame(this.boucle)
    const maintenant = performance.now()
    const dt = Math.min(0.05, (maintenant - this.dernier) / 1000)
    this.dernier = maintenant
    this.temps += dt
    const calme = this.options.reduireMouvement
    if (this.intro === null) this.intro = !calme && this.cible < 0.04
    this.uTemps.value = this.temps
    this.uAnime.value = calme ? 0 : 1

    this.affichee += (this.cible - this.affichee) * (calme ? 1 : Math.min(1, dt * 4))
    const p = this.affichee * 0.97
    this.animerCamera(p, dt, calme)
    this.animerMonde(p, dt, calme)
    this.animerVitrines(p, dt, calme)
    this.animerRoute(calme)
    this.detecterSurvol()
    this.renderer.render(this.scene, this.camera)
  }

  detruire() {
    cancelAnimationFrame(this.boucleId)
    this.actif = false
    this.detruite = true
    const c = this.options.canvas
    c.removeEventListener('pointermove', this.surMouvement)
    c.removeEventListener('pointerleave', this.surSortie)
    c.removeEventListener('click', this.surClicCanvas)
    window.removeEventListener('pointermove', this.surMouvementFenetre)
    this.pointilles.dispose()
    this.scene.traverse((objet) => {
      const m = objet as Mesh
      m.geometry?.dispose()
      const materiaux = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
      for (const mat of materiaux) {
        ;(mat as MeshBasicMaterial).map?.dispose()
        mat.dispose()
      }
    })
    this.renderer.dispose()
  }
}

export function webglDisponible(): boolean {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
