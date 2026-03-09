export interface SelectOption {
  value: string;
  label: string;
}

export const brokerageOptions: SelectOption[] = [
  { value: "kellarWilliams", label: "Kellar Williams" },
  { value: "blue", label: "Blue" },
  { value: "purple", label: "Purple" },
  { value: "red", label: "Red" },
  { value: "jhonDoe", label: "Jhon Doe" },
  { value: "other", label: "Other" },
];

export const marketOptions = [
  { value: "market_1", label: "Market_1" },
  { value: "market_2", label: "Market_2" },
  { value: "market_3", label: "Market_3" },
  { value: "market_4", label: "Market_4" },
];
export const agentOptions = [
  { value: "agent_1", label: "Agent_1" },
  { value: "agent_2", label: "Agent_2" },
  { value: "agent_3", label: "Agent_3" },
  { value: "agent_4", label: "Agent_4" },
];

export const titleCompanyOptions = [
  { value: "titleCompany_1", label: "Title Company_1" },
  { value: "titleCompany_2", label: "Title Company_2" },
  { value: "titleCompany_3", label: "Title Company_3" },
  { value: "titleCompany_4", label: "Title Company_4" },
];

export const orderListData = [
  { title: "The Premier package", price: 174 },
  { title: "*Discount RKt25 applied", price: 25 },
  { title: "Drone photos", price: 75 },
  { title: "Instagram reel", price: 75 },
  { title: "virtual staging", price: 75 },
];

export const orderTotalData = {
  price: 1756,
  title: "Total",
  save: 400,
};

export const EditorOptions = {
  height: 500,
  toolbar: [
    'heading', '|',
    'imageUpload', 'insertTable', 'mediaEmbed', '|',
    'undo', 'redo'
  ],
  buttonList: [
    ["undo", "redo"],
    ["removeFormat"],
    ["fontSize", "font"],
    ["bold", "underline", "italic"],
    ["fontColor", "hiliteColor"],
    ["align", "horizontalRule", "list", "lineHeight"],
    ["indent", "outdent", "textStyle"],
    ["table", "link", "image","video"],
    ["preview", "save", "print"],
    ["fullScreen", "showBlocks", "codeView"],
    
  ],
  imageRotation: false,
  minHeight: "200px",
  font: [
    "Arial",
    "tahoma",
    "Courier New,Courier",
    "Times New Roman",
    "Comic Sans MS",
    "sans-serif",
    "impact",
    "Verdana",
  ],
  fontSize: [10,12, 14, 16, 18, 20,22,24,26,28,30,32,34,36,38,],
  colorList: [
    [
      "#828282",
      "#FF5400",
      "#676464",
      "#F1F2F4",
      "#FF9B00",
      "#F00",
      "#fa6e30",
      "#000",
      "rgba(255, 153, 0, 0.1)",
      "#FF6600",
      "#0099FF",
      "#74CC6D",
      "#FF9900",
      "#CCCCCC",
    ],
  ],
};

export const BasicEditorOptions = {
  height: 500,
  toolbar: [
    'heading', '|',
    'imageUpload', 'insertTable', 'mediaEmbed', '|',
    'undo', 'redo'
  ],
  buttonList: [
    ["undo", "redo"],
    ["bold", "underline", "italic"],
    ["fontColor", "hiliteColor"],
    ["align", "horizontalRule", "list", "lineHeight"],
    ["indent", "outdent"],
  ],
  imageRotation: false,
  minHeight: "200px",
  font: [
    "Arial",
    "tahoma",
    "Courier New,Courier",
    "Times New Roman",
    "Comic Sans MS",
    "sans-serif",
    "impact",
    "Verdana",
  ],
  colorList: [
    [
      "#828282",
      "#FF5400",
      "#676464",
      "#F1F2F4",
      "#FF9B00",
      "#F00",
      "#fa6e30",
      "#000",
      "rgba(255, 153, 0, 0.1)",
      "#FF6600",
      "#0099FF",
      "#74CC6D",
      "#FF9900",
      "#CCCCCC",
    ],
  ],
};
