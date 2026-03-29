import Option "mo:core/Option";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";

actor {
  type Game = {
    id : Nat;
    title : Text;
    description : Text;
    category : Text;
    instructions : Text;
  };

  module Game {
    public func compare(game1 : Game, game2 : Game) : Order.Order {
      Nat.compare(game1.id, game2.id);
    };
  };

  type Score = {
    user : Principal;
    gameId : Nat;
    score : Nat;
  };

  module Score {
    public func compare(score1 : Score, score2 : Score) : Order.Order {
      Nat.compare(score1.score, score2.score);
    };

    public func compareByGameId(score1 : Score, score2 : Score) : Order.Order {
      Nat.compare(score1.gameId, score2.gameId);
    };
  };

  let games = Map.empty<Nat, Game>();
  let scores = Map.empty<Nat, Score>();

  var nextGameId = 0;
  var nextScoreId = 0;

  public shared ({ caller }) func addGame(game : Game) : async () {
    let newGame : Game = {
      game with
      id = nextGameId;
    };
    games.add(nextGameId, newGame);
    nextGameId += 1;
  };

  public query func getAllGames() : async [Game] {
    games.values().toArray().sort();
  };

  public query func getGamesByCategory(category : Text) : async [Game] {
    games.values().filter(
      func(game) { Text.equal(game.category, category) }
    ).toArray().sort();
  };

  public query func getGame(id : Nat) : async Game {
    switch (games.get(id)) {
      case (null) { Runtime.trap("Game not found") };
      case (?game) { game };
    };
  };

  public shared ({ caller }) func submitScore(gameId : Nat, scoreValue : Nat) : async () {
    if (not games.containsKey(gameId)) {
      Runtime.trap("Game does not exist");
    };
    let score : Score = {
      user = caller;
      gameId;
      score = scoreValue;
    };
    scores.add(nextScoreId, score);
    nextScoreId += 1;
  };

  public query func getGameScores(gameId : Nat) : async [Score] {
    scores.values().filter(
      func(score) { score.gameId == gameId }
    ).toArray().sort();
  };

  public query ({ caller }) func getMyScores() : async [Score] {
    scores.values().filter(
      func(score) { Principal.equal(score.user, caller) }
    ).toArray().sort(Score.compareByGameId);
  };
};
