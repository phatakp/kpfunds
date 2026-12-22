import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import { AmountInput } from "./amount-input";
import { BooleanInput } from "./boolean-input";
import { DateInput } from "./date-input";
import { FormErrorMap } from "./error-map";
import { FilterInput } from "./filter-input";
import { FlatNumberInput } from "./flat-number";
import { NumberInput } from "./number-input";
import { SelectInput } from "./select-input";
import { SubmitButton } from "./submit-button";
import { TextInput } from "./text-input";

const { fieldContext, formContext, useFieldContext, useFormContext } =
	createFormHookContexts();

const { useAppForm, withFieldGroup, withForm, useTypedAppFormContext } =
	createFormHook({
		fieldComponents: {
			TextInput,
			SelectInput,
			DateInput,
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
