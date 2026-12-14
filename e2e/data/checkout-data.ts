export interface CustomerDetails {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export interface CartItem {
  name: string;
  priceInCents: number;
  quantity: number;
}

export interface CheckoutTotals {
  itemTotalInCents: number;
  taxInCents: number;
  totalInCents: number;
}

export const checkoutData = {
  productNames: ['Sauce Labs Backpack', 'Sauce Labs Bike Light'] as const,
  customer: {
    firstName: 'Alex',
    lastName: 'Morgan',
    postalCode: 'SW1A 1AA',
  } satisfies CustomerDetails,
  taxRateBasisPoints: 800,
};

export const checkoutValidationCases = [
  {
    id: 'UI-003',
    description: 'a missing last name',
    customer: { ...checkoutData.customer, lastName: '' },
    errorMessage: 'Error: Last Name is required',
  },
  {
    id: 'UI-004',
    description: 'a missing first name',
    customer: { ...checkoutData.customer, firstName: '' },
    errorMessage: 'Error: First Name is required',
  },
  {
    id: 'UI-005',
    description: 'a missing postal code',
    customer: { ...checkoutData.customer, postalCode: '' },
    errorMessage: 'Error: Postal Code is required',
  },
  {
    id: 'UI-006',
    description: 'empty customer details',
    customer: { firstName: '', lastName: '', postalCode: '' },
    errorMessage: 'Error: First Name is required',
  },
];
