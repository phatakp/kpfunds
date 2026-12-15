/** biome-ignore-all lint/correctness/noChildrenProp: <ignore> */ /** biome-ignore-all lint/suspicious/noExplicitAny: <ignore> */

import { AlertCircle } from "lucide-react";
import { extractMessages } from "#/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useFormContext } from "./hooks";

export function FormErrorMap() {
	const form = useFormContext();

	return (
		<form.Subscribe
			selector={(state) => ({
				errorMap: state.errorMap,
				errors: state.errors,
			})}
			children={({ errorMap, errors }) => {
				// Collect form-level errors from all triggers (onSubmit, onChange, onServer, etc.)
				const messages = Array.from(
					new Set([
						...extractMessages(errorMap.onSubmit),
						...extractMessages(errorMap.onServer),
						...extractMessages(errorMap.onChange),
						...extractMessages(errors),
					]),
				);

				if (messages.length === 0) return null;

				return (
					<Alert variant="destructive" className="mb-4">
						<AlertCircle className="h-4 w-4" />
						<AlertTitle>Error</AlertTitle>
						<AlertDescription>
							{messages.length === 1 ? (
								<p>{messages[0]}</p>
							) : (
								<ul className="list-disc pl-4 space-y-1">
									{messages.map((msg, idx) => {
										if (msg.includes(":")) {
											const [fld, ms] = msg.split(":");
											return (
												<li key={idx} className="flex items-center gap-1">
													<Badge>{fld}</Badge>
													{ms}
												</li>
											);
										}
										return <li key={idx}>{msg}</li>;
									})}
								</ul>
							)}
						</AlertDescription>
					</Alert>
				);
			}}
		/>
	);
}
