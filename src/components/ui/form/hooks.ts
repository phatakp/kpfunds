import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import { AmountInput } from "./amount-input";
import { BooleanInput } from "./boolean-input";
import { FormErrorMap } from "./error-map";
import { FilterInput } from "./filter-input";
import { FlatNumberInput } from "./flat-number";
import { FormDateInput } from "./form-date-input";
import { FormDateRange } from "./form-date-range";
import { FormSelectInput } from "./form-select-input";
import { FormTextInput } from "./form-text-input";
import { NumberInput } from "./number-input";
import { SubmitButton } from "./submit-button";

const { fieldContext, formContext, useFieldContext, useFormContext } =
	createFormHookContexts();

const { useAppForm, withFieldGroup, withForm, useTypedAppFormContext } =
	createFormHook({
		fieldComponents: {
			FormTextInput,
			FormSelectInput,
			FormDateInput,
			FormDateRange,
			AmountInput,
			BooleanInput,
			FilterInput,
			FlatNumberInput,
			NumberInput,
		},
		formComponents: {
			SubmitButton,
			ErrorMap: FormErrorMap,
		},
		fieldContext,
		formContext,
	});

export {
	useAppForm,
	useFieldContext,
	useFormContext,
	useTypedAppFormContext,
	withFieldGroup,
	withForm,
};
