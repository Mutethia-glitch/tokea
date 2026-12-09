import { Redirect } from "expo-router";

// The tab is an action, not a persistent screen. A direct deep link returns
// to Discover; normal tab presses are intercepted by the verified host flow.
export default function HostActionRoute(){
  return <Redirect href="/(tabs)"/>;
}
