import { LayerSource } from '@tamu-gisc/common/types';

import { IComposedConnections } from '../connections';
import { IComposedIDefinitions } from '../definitions';
import { IFactoryExcludeOptions } from '../utils/definitionFactory';
import { MainMapLayerSources } from '../definitions/main.definitions';

export { buildingsClickLayerNative, commonLayerProps } from '../definitions/main.definitions';

// Persistent layer definitions that will be processed by a factory and added to the map.
export function LayerSources(
  connections: IComposedConnections,
  definitions: IComposedIDefinitions,
  options?: IFactoryExcludeOptions<IComposedIDefinitions>
): Array<LayerSource> {
  return MainMapLayerSources(connections, definitions, options);
}

export const ThreeDLayers: Array<LayerSource> = [
  {
    type: 'scene',
    id: 'three-d-buildings-scene-layer',
    title: '3D Buildings',
    url: 'https://services1.arcgis.com/qr14biwnHA6Vis6l/ArcGIS/rest/services/SketchupCampus_2082019/SceneServer',
    listMode: 'show',
    visible: true,
    // popupComponent: Popups.BasePopupComponent,
    native: {
      outFields: ['*'],
      definitionExpression: "WhereFrom = 'arch'",
      popupEnabled: false,
      // Each building's base on the ground, wherever its model's own heights put it (#555). The models carry their real
      // ground elevation, 85.7 to 111.5 m across the 731 of them, and this scene's ground is flat at 0 m (it has no
      // elevation layer), so no one offset can be right: `absolute-height` with -107 m, used until 30 November 2026,
      // buried 182 buildings to the roof and sank 519 by more than a metre (Entomology Research Lab 0815's base at
      // -4.6 m, where it showed as a flat slab that flickered against its footprint), and floated 96 by up to 4.5 m.
      // Checked on dev against Entomology Research Lab and four buildings that looked right before - Academic Building,
      // Rudder Tower, Evans Library and Kyle Field - which look the same (docs/screenshots/555-3d-buildings/).
      // `relative-to-ground` with no offset is not the same thing: it adds the models' 100 m to the ground, and every
      // building floats out of view. `three-d-buildings.spec.ts` checks where the layer places them.
      elevationInfo: {
        mode: 'on-the-ground'
      },
      renderer: {
        type: 'simple',
        symbol: {
          type: 'mesh-3d',
          symbolLayers: [
            {
              type: 'fill',
              material: {
                color: 'rgba(209, 210, 202, 1)',
                colorMixMode: 'replace'
              },
              edges: {
                type: 'solid',
                color: 'rgba(0, 0, 0, 0.75)',
                size: '1px'
              },
              castShadows: true
            }
          ]
        }
      }
    } as unknown as Record<string, unknown>
  }
];
