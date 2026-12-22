import { createContext, type ReactNode, useContext, useEffect } from "react";
import { useAppForm } from "#/components/ui/form/hooks";
import { TxnFilterSchema } from "#/integrations/zod/txn.schema";
import { getTxnFilterDefaultValues } from "#/lib/utils";
import type { Committee } from "#/types/enums";
import type { TxnFilterFormOptions } from "#/types/txns";

const TxnFilterFormContext = createContext({} as TxnFilterFormOptions);

export const TxnFilterFormProvider = ({
	children,
	committee,
	year,
}: {
	children: ReactNode;
	committee: Committee;
	year: number;
}) => {
	const txnFilterFormOptions = getTxnFilterDefaultValues(committee, year);
	const form = useAppForm({
		...txnFilterFormOptions,
		validators: { onChange: TxnFilterSchema },
		onSubmit: () => {},
	});

	// Refresh for committee change
	useEffect(() => {
		form.setFieldValue("committee", committee);
		form.setFieldValue("page", 1);
	}, [committee, form.setFieldValue]);

	return (
		<TxnFilterFormContext.Provider value={txnFilterFormOptions}>
			<form
				className="px-4"
				onSubmit={(e) => {
					e.preventDefault();
					form.handleSubmit();
				}}
			>
				<form.AppForm>{children}</form.AppForm>
			</form>
		</TxnFilterFormContext.Provider>
	);
};

export const useTxnFilterFormContext = () => useContext(TxnFilterFormContext);
