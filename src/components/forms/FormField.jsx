import {
  FormInput,
  FormSelect,
  FormDatePicker,
  FormRadioGroup,
  ETFAutocomplete,
} from "@/components/forms";

const FormField = ({ field, value, onChange, error, items, etfName, isin, onNameChange, onIsinChange, errorMessage }) => {
  const commonProps = {
    ...field,
    value,
    onChange,
    error,
  };

  let formElement = null;
  switch (field.element_type) {
    case "input":
      formElement = <FormInput {...commonProps} />;
      break;

    case "select":
      formElement = <FormSelect {...commonProps} />;
      break;

    case "date":
      formElement = <FormDatePicker {...commonProps} />;
      break;

    case "radio":
      formElement = <FormRadioGroup {...commonProps} />;
      break;

    case "autocomplete":
      formElement = <ETFAutocomplete  
              items={items}
              etfName={etfName}
              isin={isin}
              onNameChange={onNameChange}
              onIsinChange={onIsinChange}
              errorMessage={errorMessage} />;
      break;

    default:
      return null;
  }
  if(field.removeContainer) {
    return formElement;
  }
  return <div className={field.containerClass}>{formElement}</div>;
};

export default FormField;