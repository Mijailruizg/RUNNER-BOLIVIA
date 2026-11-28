import Phaser from 'phaser';
// Canal de comunicación entre Vue (interfaz) y Phaser (juego)
export const EventBus = new Phaser.Events.EventEmitter();
