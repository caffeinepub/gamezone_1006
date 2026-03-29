import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Game {
    id: bigint;
    title: string;
    description: string;
    instructions: string;
    category: string;
}
export interface Score {
    user: Principal;
    gameId: bigint;
    score: bigint;
}
export interface backendInterface {
    addGame(game: Game): Promise<void>;
    getAllGames(): Promise<Array<Game>>;
    getGame(id: bigint): Promise<Game>;
    getGameScores(gameId: bigint): Promise<Array<Score>>;
    getGamesByCategory(category: string): Promise<Array<Game>>;
    getMyScores(): Promise<Array<Score>>;
    submitScore(gameId: bigint, scoreValue: bigint): Promise<void>;
}
