import { About } from "./components/about";
import Diamond from "./components/diamond";



function App() {

    return (
      <main className="overflow-x-hidden">
      <About />
      <About />
      <About />
        <div className="h-screen w-full fixed top-0 z-10 hidden lg:block">
          <Diamond />
        </div>
        <About />
        <About />
      </main>
    );
}

export default App;
