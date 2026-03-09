export const componentNames = {
    row: 'BootstrapRow',
    column: 'BootstrapColumn',
    title: 'BoundTitle',
    registrationForm: 'RegistrationForm',
    headshot: 'BoundHeadshot',
    logo: 'BoundLogo',
    cta: 'BoundCTA',
    leftBanner: 'BoundLeftBanner',
    video: 'BoundVideo',
}

export const defaultComponentBindingNames = {
    title: 'title',
    cta: 'cta',
    leftBanner: 'left-banner',
    headshot: 'headshot',
    logo: 'logo',
    video: 'video',
}

export const bindingInput = {
  name: 'binding',
  friendlyName: 'Component binding name',
  helperText: 'this is the name of the binding to use when resolving display text for this component',
  type: 'string',
  defaultValue: '',
};

export const borderUtilityInputs = [
  {
    name: 'border',
    friendlyName: 'Border enable',
    helperText: 'Enable or disable the border',
    type: 'boolean',
    defaultValue: true,
  },
  {
    name: 'borderColor',
    friendlyName: 'Border color',
    helperText: 'Select the Bootstrap theme border color',
    type: 'string',
    defaultValue: 'primary',
    enum: ['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'light', 'dark']
  },
  {
    name: 'borderWidth',
    friendlyName: 'Border width',
    helperText: 'Select the border width (1-5). Units are rems. 1 rem = 16 pixels typically',
    type: 'number',
    defaultValue: 1
  },
];

export const spacingUtilityInputs = [
  {
    name: 'padding',
    friendlyName: 'Padding',
    helperText: 'Select the padding (0-5). Units are rems. 1 rem = 16 pixels typically',
    type: 'number',
    defaultValue: 2
  },
  {
    name: 'margin',
    friendlyName: 'Margin',
    helperText: 'Select the margin (0-5). Units are rems. 1 rem = 16 pixels typically',
    type: 'number',
    defaultValue: 2
  },
];

export const flexboxUtilityInputs = [
  {
    name: 'flexbox',
    friendlyName: 'Flexbox',
    helperText: 'Enable flexbox layout. This is useful for positioning elements within the row.',
    type: 'boolean',
    defaultValue: true,
  },
  {
    name: 'justifyContent',
    friendlyName: 'Justify Content',
    helperText: 'Select the justify content option for the flexbox layout.',
    type: 'string',
    enum: [
      {
        label: '(none)',
        value: ''
      },
      {
        label: 'start',
        value: 'justify-content-start'
      },
      {
        label: 'end',
        value: 'justify-content-end'
      },
      {
        label: 'center',
        value: 'justify-content-center'
      },
      {
        label: 'space between',
        value: 'justify-content-between'
      },
      {
        label: 'space around',
        value: 'justify-content-around'
      },
      {
        label: 'space around',
        value: 'justify-content-evenly'
      }
    ],
    defaultValue: 'justify-content-center'
  },
  {
    name: 'alignContent',
    friendlyName: 'Align Items',
    helperText: 'Select the align items option for the flexbox layout.',
    type: 'string',
    enum: [
      {
        label: '(none)',
        value: ''
      },
      {
        label: 'start',
        value: 'align-items-start'
      },
      {
        label: 'end',
        value: 'align-items-end'
      },
      {
        label: 'center',
        value: 'align-items-center'
      },
      {
        label: 'baseline',
        value: 'align-items-baseline'
      },
      {
        label: 'stretch',
        value: 'align-items-stretch'
      }
    ],
    defaultValue: 'align-items-center'
  },
];

export const otherInputs = [
  {
    name: 'other',
    friendlyName: 'Other Bootstrap Classes',
    helperText: 'Enter other bootstrap classes where needed.  Separate multiple classes with spaces. Ex: "mt-3 mb-3"',
    type: 'string',
    defaultValue: ''
  }
];

export const columnInputs = [
  {
    name: 'col',
    friendlyName: 'Column',
    helperText: 'Select the column size (1-12)',
    type: 'number',
    defaultValue: 3
  },
  {
    name: 'colSm',
    friendlyName: 'Column (Small)',
    helperText: 'Select the column size (1-12) for small (<768px) screens',
    type: 'number',
    defaultValue: null
  },
  {
    name: 'colMd',
    friendlyName: 'Column (Medium)',
    helperText: 'Select the column size (1-12) for medium (>992px) screens',
    type: 'number',
    defaultValue: null
  },
  {
    name: 'colLg',
    friendlyName: 'Column (Large)',
    helperText: 'Select the column size (1-12) for large (<1200px) screens',
    type: 'number',
    defaultValue: null
  },
  {
    name: 'colXl',
    friendlyName: 'Column (Extra Large)',
    helperText: 'Select the column size (1-12) for extra large screens',
    type: 'number',
    defaultValue: null
  },
];
