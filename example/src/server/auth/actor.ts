// Who is making the request. Built on the server from the session, never from client input.
export interface Actor {
  userId: string;
}
