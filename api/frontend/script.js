async function submitData() {

  const raw =
    document.getElementById("input").value;

  try {

    const data = JSON.parse(raw);

    const res = await fetch(
      "http://localhost:3000/bfhl",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json"
        },
        body: JSON.stringify({ data })
      }
    );

    const result = await res.json();

    document.getElementById("result")
      .textContent =
      JSON.stringify(result, null, 2);

  } catch (err) {

    document.getElementById("result")
      .textContent =
      err.message;
  }
}