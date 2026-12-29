import { useState } from "react";
import {
	useGetAllMembers,
	useUpdateMember,
} from "#/client/actions/users.actions";
import { COMMITTEE } from "#/lib/constants";
import { capitalize, cn } from "#/lib/utils";
import type { Committee } from "#/types/enums";
import { BalanceCardLoader } from "@/components/shared/loaders/balance-card-loader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "../ui/button";
import { SelectInput } from "../ui/inputs/select-input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../ui/table";

export function AllMemberList() {
	const [committee, setCommittee] = useState<Committee>(COMMITTEE.CULTURAL);
	const { data: members = [], isLoading } = useGetAllMembers(committee);
	const { mutate } = useUpdateMember();

	if (isLoading) return <BalanceCardLoader />;

	return (
		<Card className="w-full">
			<CardHeader className="pt-4">
				<CardTitle className="title text-xl capitalize">
					All {committee} Members{" "}
				</CardTitle>
			</CardHeader>
			<CardContent className={cn("grid w-full gap-4")}>
				<div className="p-4 w-fit flex items-center gap-4">
					<span className="font-semibold text-sm">Committee</span>
					<SelectInput
						entity=""
						options={Object.values(COMMITTEE).map((c) => ({
							label: capitalize(c),
							value: c,
						}))}
						value={committee}
						setValue={(v) => setCommittee(v as Committee)}
						hideClear
					/>
				</div>

				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Name</TableHead>
							<TableHead className="text-right">Action</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{members.map((mem) => {
							return (
								<TableRow key={mem.userId}>
									<TableCell className="text-sm truncate">
										{mem.user.name} ({mem.user.flatId})
									</TableCell>
									<TableCell className="text-right">
										<Button
											className="shrink-0"
											size={"sm"}
											variant={mem.isActive ? "destructive" : "success"}
											onClick={() =>
												mutate({
													data: {
														committee,
														isActive: !mem.isActive,
														userId: mem.userId,
													},
												})
											}
										>
											{mem.isActive ? "Deactivate" : "Activate"}
										</Button>
									</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	);
}
