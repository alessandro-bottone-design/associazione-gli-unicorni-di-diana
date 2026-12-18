import { asset } from '@/lib/utils'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

export const dracoLoader = new DRACOLoader()
  .setDecoderPath(asset('/media/draco/'))
  .setWorkerLimit(1)
