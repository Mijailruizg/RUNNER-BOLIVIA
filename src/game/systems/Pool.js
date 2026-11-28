/** Object pooling de sprites para evitar recolección de basura en cada frame */
export class SpritePool {
  constructor(scene) {
    this.scene = scene;
    this.free = new Map();
    this.created = 0;
  }

  get(texture, frame) {
    const list = this.free.get(texture);
    let s = list && list.pop();
    if (!s) {
      s = this.scene.add.image(0, 0, texture, frame);
      s.poolKey = texture;
      this.created++;
    } else if (frame !== undefined) {
      s.setFrame(frame);
    }
    s.setVisible(true).setAlpha(1).setAngle(0).clearTint().setOrigin(0.5, 1).setBlendMode(0).setFlipX(false);
    return s;
  }

  release(s) {
    if (!s) return;
    s.setVisible(false);
    let list = this.free.get(s.poolKey);
    if (!list) this.free.set(s.poolKey, (list = []));
    list.push(s);
  }

  /** Destruye los sprites libres de texturas que se van a liberar */
  purge(keys) {
    for (const k of keys) {
      const list = this.free.get(k);
      if (list) { list.forEach((s) => s.destroy()); this.free.delete(k); }
    }
  }
}
