export class Habit {
    id: number;
    name: string;
    shortName: string | null;
    /** yyyy-MM-dd; day the habit was created. */
    createdAt: string | null;
    /** Position on the habits list; lower values are shown first. */
    sortOrder: number;

    constructor(id: number, name: string, shortName: string | null, createdAt: string | null = null, sortOrder: number = 0) {
        this.id = id;
        this.name = name;
        this.shortName = shortName;
        this.createdAt = createdAt;
        this.sortOrder = sortOrder;
    }
}
