import { Application } from "../../type";

export default function IndexPage({ apps }: { apps: Application[] }) {
  return (
    <html>
      <head>
        <title>Deployer</title>
        <style>{`
          * {
            font-family: sans-serif;
             margin: 0;
            padding: 0;
          } 
          body {
            background: #f4f6fa;
          }
          .container {
            max-width: 400px;
            margin: 60px auto;
            background: #fff;
            border-radius: 12px;
            box-shadow: 0 4px 24px rgba(0,0,0,0.08);
            padding: 32px 24px;
          }
          h1 {
            text-align: center;
            color: #22223b;
            margin-bottom: 24px;
            font-size: 2rem;
          }
          form {
            display: flex;
            flex-direction: column;
            gap: 18px;
          }
          select {
            width: 100%;
            padding: 10px;
            border-radius: 6px;
            border: 1px solid #c9c9c9;
            font-size: 1rem;
            background: #f8f9fa;
          }
          button {
            background: #3a86ff;
            color: #fff;
            border: none;
            border-radius: 6px;
            padding: 12px;
            font-size: 1rem;
            cursor: pointer;
            transition: background 0.2s;
          }
          button:hover {
            background: #265dbe;
          }
        `}</style>
      </head>
      <body>
        <div className="container">
          <h1>Deployer</h1>
          <form action="/redeploy" method="post">
            <select name="app" id="app">
              {apps.map((app) => (
                <option key={app.name} value={app.name}>
                  {app.name.toUpperCase()}
                </option>
              ))}
            </select>
            <button>Deploy</button>
          </form>
        </div>
      </body>
    </html>
  );
}
