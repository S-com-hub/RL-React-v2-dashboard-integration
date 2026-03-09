/* global google */
import * as React from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import parse from "autosuggest-highlight/parse";
import throttle from "lodash/throttle";
import Geocode from "react-geocode";

import { LocationInfoObject } from "../../model/Location";
import { GOOGLE_API_KEY } from "../../../config";

const autocompleteService = { current: null };

interface MainTextMatchedSubstrings {
  offset: number;
  length: number;
}
interface StructuredFormatting {
  main_text: string;
  secondary_text: string;
  main_text_matched_substrings: readonly MainTextMatchedSubstrings[];
}
interface PlaceType {
  description: string;
  structured_formatting: StructuredFormatting;
  componentRestrictions: { country: "us" };
}

interface PlacesSearchProps {
  label?: string;
  disabled?: boolean;
  getFormattedAddress?: any;
  type?: string;
  // refEl?: any;
  updateParentState?:any;
  updateParentStatee?:any
}

const PlacesSearch: React.FunctionComponent<PlacesSearchProps> = ({
  label,
  disabled,
  getFormattedAddress,
  type,
  updateParentState,
  updateParentStatee
  // refEl,
}) => {
  // const autocomplete = new google.maps.places.Autocomplete(input, options);

  const [value, setValue] = React.useState<PlaceType | null | any>(null);

  const [inputValue, setInputValue] = React.useState("");
  const [options, setOptions] = React.useState<readonly PlaceType[]>([]);

  // const disableScroll = () => {
  //   document.body.style.overflow = "hidden";
  // };
  // const enableScroll = () => {
  //   document.body.style.overflow = "auto";
  // };
  let styleType: string;

  if (type === "admin-user-address") {
    styleType = "rl-admin-user-address"
  } else if (type === "update-profile-address") {
    styleType = "rl-update-profile-address"
  } else {
    styleType = "noAddressStyle"
  }
  const test = document.getElementsByClassName("MuiAutocomplete-popper")
  setTimeout(() => {
    test && test.length && test[0].classList.add(styleType);
  }, 1);

  const fetch = React.useMemo(
    () =>
      throttle(
        (
          request: { input: string; componentRestrictions: any },
          callback: (results?: readonly PlaceType[]) => void
        ) => {
          (autocompleteService.current as any).getPlacePredictions(
            request,
            callback
          );
        },
        200
      ),
    []
  );

  const google = window.google;

  React.useEffect(() => {
    let active = true;

    if (!autocompleteService.current && google) {
      autocompleteService.current = new (
        window as any
      ).google.maps.places.AutocompleteService();
    }
    if (!autocompleteService.current) {
      return undefined;
    }

    if (inputValue === "") {
      getFormattedAddress(null);
      // enableScroll();

      setOptions(value ? [value] : []);
      return undefined;
    }

    fetch(
      { input: inputValue, componentRestrictions: { country: "us" } },
      (results?: readonly PlaceType[]) => {
        if (active) {
          let newOptions: readonly PlaceType[] = [];

          if (value) {
            newOptions = [value];
          }

          if (results) {
            newOptions = [...newOptions, ...results];
          }
          // disableScroll();
          setOptions(newOptions);
        }
      }
    );

    if (value && value.description) {
      generateAddressFromDescription(value.description);
    }

    return () => {
      active = false;
    };
  }, [value, inputValue, fetch]);

 

  const generateAddressFromDescription = (description: string) => {
    Geocode.setApiKey(GOOGLE_API_KEY);
    Geocode.fromAddress(description).then(
      (response) => {
        const { lat, lng } = response.results[0].geometry.location;

        Geocode.fromLatLng(lat.toString(), lng.toString()).then(
          (response) => {
            const formattedAddress = response.results[0].formatted_address;
            let city,
              state,
              country,
              postalCode,
              streetAddress,
              streetNumber,
              route;
            for (
              let i = 0;
              i < response.results[0].address_components.length;
              i++
            ) {
              for (
                let j = 0;
                j < response.results[0].address_components[i].types.length;
                j++
              ) {
                switch (response.results[0].address_components[i].types[j]) {
                  case "locality":
                    city = response.results[0].address_components[i].long_name;
                    break;
                  case "administrative_area_level_1":
                    state =
                      response.results[0].address_components[i].short_name;
                    break;
                  case "country":
                    country =
                      response.results[0].address_components[i].long_name;
                    break;
                  case "postal_code":
                    postalCode =
                      response.results[0].address_components[i].long_name;

                    break;
                  case "street_address":
                    streetAddress =
                      response.results[0].address_components[i].long_name;

                    break;
                  case "street_number":
                    streetNumber =
                      response.results[0].address_components[i].long_name;

                    break;
                  case "route":
                    route = response.results[0].address_components[i].long_name;

                    break;
                }
              }
            }

            let locationData: LocationInfoObject = {
              coordinates: {
                lat,
                lng,
              },
              address: {
                city,
                state,
                country,
                postalCode,
                formattedAddress: streetNumber
                  ? streetNumber.concat(" ", route)
                  : formattedAddress,
              },
            };

            getFormattedAddress(locationData);
            // enableScroll();
          },
          (error) => {
            console.error(error);
          }
        );
      },
      (error) => {
        console.error(error);
      }
    );
  };

  const onKeyDown = (e) => {
    if (e.code === "Tab") {
      //e.preventDefault();
      if (options.length > 0) {
        setValue(inputValue)
        generateAddressFromDescription(options[0].description);
      } else {
        setValue(inputValue)
        getFormattedAddress({
          coordinates: {
            lat: 0,
            lng: 0
          },
          address: {
            formattedAddress: inputValue
          }
        });
      }
    }
  };

  // const onBlur = (e) => {
  //   e.preventDefault();
  //   generateAddressFromDescription(options[0].description);
  // }

  return (
    <Autocomplete
      //placeholder="Address"
      id="google-map-demo"
      sx={{ width: 300 }}
      getOptionLabel={(option) =>
        typeof option === "string" ? option : option.description
      }
      disabled={disabled}
      filterOptions={(x) => x}
      options={options}
      autoComplete
      includeInputInList
      filterSelectedOptions
      // onBlur={onBlur}
      value={value}
      onChange={(event: any, newValue: PlaceType | null) => {
        setOptions(newValue ? [newValue, ...options] : options);
        setValue(newValue);
      }}
      onKeyDown={onKeyDown}
      onInputChange={(event, newInputValue) => {
        setInputValue(newInputValue);
        updateParentState && updateParentState(newInputValue);
        if(newInputValue ==''){
          updateParentStatee &&    updateParentStatee(false)
      }
      }}
      renderInput={(params) => (
        <TextField {...params} label={label} fullWidth placeholder="Address" />
      )}
      renderOption={(props, option) => {
        const matches = option?.structured_formatting?.main_text_matched_substrings || [];
        const parts = parse(
            option?.description,
            matches.map((match) => {
                if (match && match.offset !== undefined && match.length !== undefined) {
                    return [match.offset, match.offset + match.length];
                }
                return [];
            })
        );
    

        return (
          <li {...props}>
            <Grid container alignItems="center">
              <Grid item>
                <Box
                  component={LocationOnIcon}
                  sx={{ color: "text.secondary", mr: 2 }}
                />
              </Grid>
              <Grid item xs>
                {parts.map((part, index) => (
                  <span
                    key={index}
                    style={{
                      fontWeight: part.highlight ? 700 : 400,
                    }}
                  >
                    {part.text}
                  </span>
                ))}
                <Typography variant="body2" color="text.secondary">
                  {option.description}
                </Typography>
              </Grid>
            </Grid>
          </li>
        );
      }}
    />
  );
};
export default PlacesSearch;
