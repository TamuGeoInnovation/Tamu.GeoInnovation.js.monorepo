import { TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { StorageService } from 'ngx-webstorage-service';

import { AppStorage, LocalStoreService } from '@tamu-gisc/common/ngx/local-store';

import { SettingsService } from './common-ngx-settings.service';

/** An in-memory stand-in for the browser's local storage, so a test can read back what was written. */
const memoryStorage = (): StorageService => {
  const held = new Map<string, unknown>();

  return {
    get: (key: string) => held.get(key),
    set: (key: string, value: unknown) => {
      held.set(key, value);
    },
    has: (key: string) => held.has(key),
    remove: (key: string) => {
      held.delete(key);
    },
    clear: () => {
      held.clear();
    }
  } as unknown as StorageService;
};

describe('SettingsService', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule]
    }).compileComponents();
  });

  it('should create', () => {
    const service: SettingsService = TestBed.inject(SettingsService);
    expect(service).toBeDefined();
  });

  it('should filter persistent compound settings', () => {
    const service: SettingsService = TestBed.inject(SettingsService);
    expect(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (service as any).getPersistentCompoundSettings({
        no: {
          storage: {},
          persistent: false
        },
        maybe: {
          storage: {}
        },
        yes: {
          storage: {},
          persistent: true
        }
      })
    ).toEqual({
      yes: {
        storage: {},
        persistent: true
      }
    });
  });

  it('should filter persistent compound settings keys', () => {
    const service: SettingsService = TestBed.inject(SettingsService);
    expect(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (service as any).getPersistentCompoundSettingsKeys({
        no: {
          storage: {},
          persistent: false
        },
        maybe: {
          storage: {}
        },
        yes: {
          storage: {},
          persistent: true
        }
      })
    ).toEqual(['yes']);
  });

  it('should reduce compound to simple settings branch', () => {
    const service: SettingsService = TestBed.inject(SettingsService);
    expect(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (service as any).compoundToSimpleSettingsBranch({
        bf: {
          storage: {},
          value: false
        },
        bt: {
          storage: {},
          value: true
        },
        s: {
          storage: {},
          value: 'string'
        },
        ni: {
          storage: {},
          value: 1
        },
        nf: {
          storage: {},
          value: 0.5
        }
      })
    ).toEqual({
      bf: false,
      bt: true,
      s: 'string',
      ni: 1,
      nf: 0.5
    });
  });

  /**
   * #205: `updateSettings` persisted nothing unless the caller had subscribed to `init`, because the
   * write to local storage lived in a `tap` inside the observable `init` returned - and a cold pipeline
   * does nothing without a subscriber. The symptom was a modal acknowledged by a visitor opening again
   * on the next page load.
   */
  describe('persistence without a subscriber (#205)', () => {
    beforeEach(async () => {
      TestBed.resetTestingModule();

      await TestBed.configureTestingModule({
        imports: [CommonModule],
        providers: [{ provide: AppStorage, useFactory: memoryStorage }]
      }).compileComponents();
    });

    const stored = () =>
      TestBed.inject(LocalStoreService).getStorageObjectKeyValue<{ [key: string]: unknown }>({
        primaryKey: 'user-preferences',
        subKey: 'modals',
        value: undefined
      });

    const initModals = (service: SettingsService) =>
      service.init({
        storage: { subKey: 'modals' },
        settings: {
          beta_acknowledge: { value: false, persistent: true }
        }
      });

    it('writes an updated setting to storage when nobody subscribed to init', () => {
      const service: SettingsService = TestBed.inject(SettingsService);

      initModals(service);
      service.updateSettings({ beta_acknowledge: true });

      expect(stored()).toEqual({ beta_acknowledge: true });
    });

    it('still writes when the caller does subscribe, and only the persistent settings', () => {
      const service: SettingsService = TestBed.inject(SettingsService);
      const seen: Array<unknown> = [];

      const subscription = service
        .init({
          storage: { subKey: 'modals' },
          settings: {
            beta_acknowledge: { value: false, persistent: true },
            session_only: { value: 'a', persistent: false }
          }
        })
        .subscribe((settings) => seen.push(settings));

      service.updateSettings({ beta_acknowledge: true, session_only: 'b' });

      // The caller's stream still carries both, as it always did.
      expect(seen[seen.length - 1]).toEqual({ beta_acknowledge: true, session_only: 'b' });
      // Only the persistent one is written.
      expect(stored()).toEqual({ beta_acknowledge: true });

      subscription.unsubscribe();
    });

    it('keeps writing after the caller unsubscribes', () => {
      const service: SettingsService = TestBed.inject(SettingsService);

      initModals(service).subscribe().unsubscribe();
      service.updateSettings({ beta_acknowledge: true });

      expect(stored()).toEqual({ beta_acknowledge: true });
    });
  });
});
