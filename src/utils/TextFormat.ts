export const TextAbstract = (text: string, length: number) => {
  if (text == null) {
    return "";
  }
  if (text.length <= length) {
    return text;
  }
  text = text.substring(0, length);
  const last = text.lastIndexOf(" ");
  text = text.substring(0, last);
  return text + "...";
};

export const camalize= (str: string) => {
  return str
    .toLowerCase()
    .replace(/[^a-zA-Z0-9-]+(.)/g, (m: any, chr: any) => chr.toUpperCase());
}
export const makeValidName = (str: string) => {
  if(str) {
    return str
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]/g, '_');
  }
  return str;
};
export const phoneNumberRawFormat = (str: string) => {
  return str && str.replace(/[- )(]/g, "");
};
export const CVVFormat = (str: string) => {
  return str && str.replace(/^[0-9]{3,4}$/g, "");
};

export const addUnderscore = (str: string) => {
  return str && str.toLowerCase().trim().replace(/\s+/g, "_");
};

export const removeUnderscore = (str: string) => {
  var i,
    frags = str && str.split("_");
  // console.log('%cTextFormat.ts line:32 frags', 'color: #007acc;', frags);
  for (i = 0; i < frags.length; i++) {
    frags[i] = frags[i].charAt(0).toUpperCase() + frags[i].slice(1);
  }
  return frags && frags.join(" ");
};
export const makeUpperCaseAfterCommas = (str: string) => {
  return (
    str &&
    str.replace(/,\s*([a-z])/g, function (d, e) {
      return ", " + e.toUpperCase();
    })
  );
};
export const removeCommas = (str: any) => {
  if(str){
    if (typeof str === 'number') {
      return str
    }
    return str.replace(",", "");  
  }
 
};

export const removeSlash = (str: string) => {
  return str && str.replace(/[\/\\]/g, "");
};

export const numsOnly = (str: string) => {
  return str && str.replace(/\D/g, "");
};

export const humanize = (str) => {
  if(str) {
    let frags = str.split("_");
    for (let i = 0; i < frags.length; i++) {
      frags[i] = frags[i].charAt(0).toUpperCase() + frags[i].slice(1);
    }
    return frags.join(" ");
  }
  return str;
};

export const findContainedOption = (inputString, options) => {
  const lowercasedInput = inputString.toLowerCase();
  for (const option of options) {
    if (lowercasedInput.includes(option.toLowerCase())) {
      return option;
    }
  }
  return null;
};

export const truncateText = (text, maxLength) => {
  if (text.length > maxLength) {
    return text.slice(0, maxLength) + "...";
  } else {
    return text;
  }
};

export const invImageURL = (str: string) => {
  if (str) {
    return "https://listerimages.s3.amazonaws.com/photos/" + str.replace(/^\.\//, "");
  } else {
    return '';
  }
};

export const getURLFilename = (url: string) => {
  if(url) {
    const urlParts = url.split("/");
    const filename = urlParts[urlParts.length - 1];
    return filename;
  }
  return url;
} 

export const modifyCreditCardString = (inputString: string) => {
  if (!inputString) return "";
  const match = inputString.match(/^XXXX(\d+)\s(.+)$/);

  if (match) {
    const endingDigits = match[1];
    const cardName = match[2];
    return `${cardName} ending in ${endingDigits}`;
  }
  // If the inputString doesn't match the expected format, return the original string
  return inputString;
};

export const addLineBreaks = (inputString, maxLineLength) => {
  const words = inputString.split(" ");
  let currentLine = "";
  const result = [];

  for (const word of words) {
    if ((currentLine + " " + word).length <= maxLineLength) {
      currentLine += (currentLine === "" ? "" : " ") + word;
    } else {
      result.push(currentLine);
      currentLine = word;
    }
  }

  if (currentLine !== "") {
    result.push(currentLine);
  }

  return result;
};

export const convertToPlural = (singular: string): string => {
  // Define common pluralization rules using regular expressions
  const pluralizationRules: [RegExp, string][] = [
    [/(ch|sh|s|x|z)$/i, "$1es"], // Words ending in ch, sh, s, x, or z
    [/([^aeiouy])y$/i, "$1ies"], // Words ending in consonant + y
    [/$/i, "s"], // Default: just add 's'
  ];

  // Apply pluralization rules
  for (const [pattern, replacement] of pluralizationRules) {
    if (singular.match(pattern)) {
      return singular.replace(pattern, replacement);
    }
  }

  return singular; // If no rules match, return the original word
};

export const minimizeAddress = (address: string) => {
  const abbreviations = {
    'north': 'n.',
    'south': 's.',
    'east': 'e.',
    'west': 'w.',
    'road': 'rd',
    'street': 'st',
    'avenue': 'ave',
    'boulevard': 'blvd',
    'drive': 'dr',
    'lane': 'ln',
    'court': 'ct',
    'highway': 'hwy',
    'parkway': 'pkwy',
    'place': 'pl',
    'square': 'sq',
    'trail': 'trl',
    'circle': 'cir',
    'terrace': 'ter'
  };

  return address.replace(/\b(north|south|east|west|road|street|avenue|boulevard|drive|lane|court|highway|parkway|place|square|trail|circle|terrace)\b/gi,
    match => abbreviations[match.toLowerCase()] || match);
}
