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
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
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
}

const ANNEE_DEBUT = 2006
const ANNEE_FIN = 2046
const ANNEE_PRESENT = 2026
const LONGUEUR = 260

export function anneeVersProgression(annee: number): number {
  return Math.min(1, Math.max(0, (annee - ANNEE_DEBUT) / (ANNEE_FIN - ANNEE_DEBUT)))
}

export function progressionVersAnnee(p: number): number {
  return ANNEE_DEBUT + p * (ANNEE_FIN - ANNEE_DEBUT)
}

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
  return { texture, canvas }
}

interface Vitrine {
  id: string
  groupe: Group
  panneau: Mesh
  cadre: Mesh
  oeuvre: OeuvreScene
  canvas: HTMLCanvasElement
  texture: CanvasTexture
  progression: number
  photo: 'attente' | 'chargement' | 'prete'
  base: Vector3
  souvenir: boolean
}

export class SceneCouloir {
  private readonly renderer: WebGLRenderer
  private readonly scene = new Scene()
  private readonly camera = new PerspectiveCamera(52, 1, 0.1, 600)
  private readonly chemin: CatmullRomCurve3
  private readonly vitrines = new Map<string, Vitrine>()
  private readonly raycaster = new Raycaster()
  private readonly pointeur = new Vector2(10, 10)
  private readonly etoiles: Points
  private readonly options: OptionsScene
  private route: Mesh | null = null
  private routeIds: string[] = []
  private survole: string | null = null
  private cible = 0
  private affichee = 0
  private actif = true
  private boucleId = 0
  private temps = 0
  private recul = 17
  private hauteur = 4.2
  private visee = 3
  private dernier = performance.now()
  private detruite = false

  constructor(options: OptionsScene) {
    this.options = options
    this.renderer = new WebGLRenderer({ canvas: options.canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    this.renderer.setClearColor(COULEURS.fond)
    this.scene.fog = new FogExp2(COULEURS.fond, 0.022)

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

    this.ajouterSol()
    this.ajouterPorteAujourdhui()
    this.ajouterVitrines()
    this.etoiles = this.creerEtoiles()
    this.scene.add(this.etoiles)

    options.canvas.addEventListener('pointermove', this.surMouvement)
    options.canvas.addEventListener('pointerleave', this.surSortie)
    options.canvas.addEventListener('click', this.surClicCanvas)
    this.boucle()
  }

  private pointChemin(p: number): Vector3 {
    return this.chemin.getPointAt(Math.min(1, Math.max(0, p)))
  }

  private ajouterSol() {
    const pas = 0.5 / LONGUEUR
    const passe = new TubeGeometry(
      new CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => this.pointChemin((i / 40) * 0.5))),
      200,
      0.07,
      6,
      false,
    )
    this.scene.add(new Mesh(passe, new MeshBasicMaterial({ color: COULEURS.texte })))

    const n = Math.floor(0.5 / (pas * 2.2))
    const points = new InstancedMesh(new BoxGeometry(0.1, 0.03, 0.55), new MeshBasicMaterial({ color: COULEURS.accent }), n)
    const temp = new Object3D()
    for (let i = 0; i < n; i++) {
      const q = 0.5 + (i / n) * 0.5
      temp.position.copy(this.pointChemin(q))
      temp.lookAt(this.pointChemin(q + 0.002))
      temp.updateMatrix()
      points.setMatrixAt(i, temp.matrix)
    }
    this.scene.add(points)

    const grille = new BufferGeometry()
    const sommets: number[] = []
    for (let i = 0; i <= 80; i++) {
      const p = this.pointChemin(i / 80)
      sommets.push(p.x - 16, -0.02, p.z, p.x + 16, -0.02, p.z)
    }
    grille.setAttribute('position', new Float32BufferAttribute(sommets, 3))
    this.scene.add(new LineSegments(grille, new LineBasicMaterial({ color: COULEURS.ligne, transparent: true, opacity: 0.6 })))
  }

  private ajouterPorteAujourdhui() {
    const p = this.pointChemin(anneeVersProgression(ANNEE_PRESENT))
    const suivant = this.pointChemin(anneeVersProgression(ANNEE_PRESENT) + 0.01)
    const porte = new Mesh(
      new TorusGeometry(7.5, 0.09, 12, 96),
      new MeshBasicMaterial({ color: COULEURS.accent, transparent: true, opacity: 0.9 }),
    )
    porte.position.set(p.x, 4.2, p.z)
    porte.lookAt(suivant.x, 4.2, suivant.z)
    this.scene.add(porte)
  }

  private ajouterVitrines() {
    const parAnnee = new Map<number, number>()
    this.options.oeuvres.forEach((o, i) => {
      const rang = parAnnee.get(o.annee) ?? 0
      parAnnee.set(o.annee, rang + 1)
      const p = anneeVersProgression(o.annee) + rang * 0.008
      const centre = this.pointChemin(p)
      const tangente = this.chemin.getTangentAt(Math.min(1, p)).normalize()
      const cote = new Vector3(-tangente.z, 0, tangente.x).multiplyScalar(i % 2 === 0 ? 6.2 : -6.2)
      const base = centre.clone().add(cote)

      const groupe = new Group()
      groupe.position.copy(base)
      const vise = centre.clone().addScaledVector(tangente, -9)
      groupe.lookAt(vise.x, base.y, vise.z)

      const socle = new BoxGeometry(2, 1.6, 2)
      if (!o.souvenir) {
        const pied = new Mesh(socle, new MeshStandardMaterial({ color: COULEURS.surface, roughness: 0.6, metalness: 0.2 }))
        pied.position.y = 0.8
        groupe.add(pied)
        const aretes = new LineSegments(new EdgesGeometry(socle), new LineBasicMaterial({ color: COULEURS.texte2 }))
        aretes.position.y = 0.8
        groupe.add(aretes)
      }

      const opacite = o.souvenir ? 0.35 + ((o.nettete ?? 50) / 100) * 0.6 : 1
      const { texture, canvas } = texturePanneau(o)
      const panneau = new Mesh(
        new PlaneGeometry(4.6, 2.875),
        new MeshBasicMaterial({ map: texture, transparent: true, opacity: opacite, side: DoubleSide, depthWrite: false }),
      )
      panneau.position.y = 3.6
      panneau.userData.id = o.id
      groupe.add(panneau)

      const cadre = new Mesh(
        new PlaneGeometry(4.95, 3.2),
        new MeshBasicMaterial({ color: COULEURS.accent, transparent: true, opacity: 0, side: DoubleSide, depthWrite: false }),
      )
      cadre.position.set(0, 3.6, -0.02)
      groupe.add(cadre)

      this.scene.add(groupe)
      this.vitrines.set(o.id, {
        id: o.id,
        groupe,
        panneau,
        cadre,
        base,
        souvenir: o.souvenir,
        oeuvre: o,
        canvas,
        texture,
        progression: p,
        photo: o.photo ? 'attente' : 'prete',
      })
    })
  }

  private creerEtoiles(): Points {
    const n = 900
    const positions = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const r = 180 + Math.random() * 120
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI * 0.45
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.6 + 10
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - LONGUEUR / 2
    }
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    return new Points(geo, new PointsMaterial({ color: '#cfd6ee', size: 0.6, transparent: true, opacity: 0.7, fog: false }))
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
      this.boucle()
    } else {
      cancelAnimationFrame(this.boucleId)
    }
  }

  setRoute(ids: string[]) {
    this.routeIds = ids.filter((id) => this.vitrines.has(id))
    if (this.route) {
      this.scene.remove(this.route)
      this.route.geometry.dispose()
      ;(this.route.material as MeshBasicMaterial).dispose()
      this.route = null
    }
    for (const v of this.vitrines.values()) {
      ;(v.cadre.material as MeshBasicMaterial).opacity = this.routeIds.includes(v.id) ? 0.85 : 0
    }
    if (this.routeIds.length >= 2) {
      const points = this.routeIds.map((id) => this.vitrines.get(id)!.base.clone().setY(0.25))
      const courbe = new CatmullRomCurve3(points)
      this.route = new Mesh(
        new TubeGeometry(courbe, Math.max(32, points.length * 24), 0.11, 8, false),
        new MeshBasicMaterial({ color: COULEURS.accent, transparent: true, opacity: 0.95 }),
      )
      this.scene.add(this.route)
    }
  }

  redimensionner(largeur: number, hauteur: number) {
    this.renderer.setSize(largeur, hauteur, false)
    const aspect = largeur / hauteur
    this.camera.aspect = aspect
    this.camera.fov = aspect < 0.8 ? 70 : aspect < 1.2 ? 62 : 52
    this.recul = aspect < 0.8 ? 25 : aspect < 1.2 ? 20 : 17
    this.hauteur = aspect < 0.8 ? 7.5 : 4.2
    this.visee = aspect < 0.8 ? -2.5 : 3
    ;(this.scene.fog as FogExp2).density = aspect < 0.8 ? 0.016 : 0.022
    this.camera.updateProjectionMatrix()
  }

  private surMouvement = (e: PointerEvent) => {
    const r = this.options.canvas.getBoundingClientRect()
    this.pointeur.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
  }

  private surSortie = () => {
    this.pointeur.set(10, 10)
  }

  private surClicCanvas = () => {
    if (this.survole) this.options.surClic(this.survole)
  }

  private detecterSurvol() {
    this.raycaster.setFromCamera(this.pointeur, this.camera)
    const touches = this.raycaster.intersectObjects([...this.vitrines.values()].map((v) => v.panneau), false)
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

  private boucle = () => {
    if (!this.actif) return
    this.boucleId = requestAnimationFrame(this.boucle)
    const maintenant = performance.now()
    const dt = Math.min(0.05, (maintenant - this.dernier) / 1000)
    this.dernier = maintenant
    this.temps += dt

    this.affichee += (this.cible - this.affichee) * (this.options.reduireMouvement ? 1 : Math.min(1, dt * 4))
    const p = this.affichee * 0.97
    const pos = this.pointChemin(p)
    const regard = this.pointChemin(p + 0.06)
    const flottement = this.options.reduireMouvement ? 0 : Math.sin(this.temps * 0.6) * 0.15
    this.camera.position.set(pos.x * 0.85, this.hauteur + flottement, pos.z + this.recul)
    this.camera.lookAt(regard.x, this.visee, regard.z)

    if (!this.options.reduireMouvement) {
      this.etoiles.rotation.y += dt * 0.004
    }

    for (const v of this.vitrines.values()) {
      const cible = v.id === this.survole ? 1.08 : 1
      v.panneau.scale.setScalar(v.panneau.scale.x + (cible - v.panneau.scale.x) * Math.min(1, dt * 10))
      if (v.photo === 'attente' && Math.abs(v.progression - this.affichee) < 0.22) this.chargerPhoto(v)
    }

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
