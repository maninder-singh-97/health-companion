export interface BodyPart {
  id: string;
  name: string;
  color: string;
  region: string;
}

export interface IssueEntry {
  type: "skin" | "bone" | "muscle" | "other";
  description: string;
  createdAt: string;
  id: string;
}
