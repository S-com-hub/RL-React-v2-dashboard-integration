import * as React from "react";
import { Form, InputGroup } from "react-bootstrap";

interface SearchComponentProps {
  placeholder?: string;
  label?: string;
  end_icon?: any;
  start_icon?: any;
  onSearchComponent?: any;
}

const SearchComponent: React.FunctionComponent<SearchComponentProps> = ({
  placeholder,
  label,
  end_icon,
  onSearchComponent,
  start_icon,
}) => {
  const onKeyUp = (event: any) => {
    if (event.key === "Enter") {
      console.log("%cSearchComponent.tsx line:21 Enter Pressed", "color: #007acc;");
      console.log(event.target.value);
      (event) => onSearchComponent(event.target.value)
    }
  };

  return (
    <InputGroup className="mb-3">
      {start_icon && start_icon}
      <Form.Control
        onChange={onSearchComponent}
        placeholder={placeholder}
        aria-label={label}
        onKeyPress={onKeyUp}
      />
      {end_icon && end_icon}
    </InputGroup>
  );
};

export default SearchComponent;
