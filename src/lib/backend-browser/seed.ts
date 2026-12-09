import type { ConfigurationEntry } from '#lib/types.ts';
import type { DefaultDataset } from '#lib/datasets/types.ts';
import clothing from '../../../datasets/clothing.json';
import snackbar from '../../../datasets/snackbar.json';

export const CONFIGURATION_DEFAULTS: readonly ConfigurationEntry[] = [
	{ id: 'shop_name', name: 'Shop name', value: '' },
	{ id: 'company_details', name: 'Company details / address', value: '' },
	{ id: 'order_weight_enabled', name: 'Activate weight field in Order page', value: '0' },
	{ id: 'custom_product_enabled', name: 'Allow adding custom product on-the-fly', value: '0' },
	{ id: 'shop_language', name: 'Shop language', value: 'fr' },
	{ id: 'theme', name: 'Dark/Light mode', value: 'light' },
	{ id: 'vat_enabled', name: 'Activate VAT support', value: '0' }
];

const DATASET_FILES = { snackbar, clothing };

export type DatasetId = keyof typeof DATASET_FILES;

// JSON imports type their values as plain strings, e.g. "cash" is a `string`, not a `PaymentMethod`:
// the tests check that the files match the stricter types.
export const DATASETS = DATASET_FILES as Record<DatasetId, DefaultDataset>;

export const DATASET_IDS = Object.keys(DATASETS) as DatasetId[];

export function isDatasetId(id: string): id is DatasetId {
	return Object.hasOwn(DATASETS, id);
}

export function configurationOverrideKeys(): Set<string> {
	return new Set(CONFIGURATION_DEFAULTS.map((entry) => entry.id));
}
