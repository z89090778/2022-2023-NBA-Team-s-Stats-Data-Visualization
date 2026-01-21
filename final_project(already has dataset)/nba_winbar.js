let steam1=[];

const teamColorMap = {
    "ATL": "#E03A3E", "BOS": "#007A33", "BRK": "#FFFFFF", "CHO": "#1D1160",
    "CHI": "#CE1141", "CLE": "#860038", "DAL": "#00538C", "DEN": "#0E2240",
    "DET": "#C8102E", "GSW": "#1D428A", "HOU": "#CE1141", "IND": "#002D62",
    "LAC": "#C8102E", "LAL": "#FDB927", "MEM": "#5D76A9", "MIA": "#98002E",
    "MIL": "#00471B", "MIN": "#0C2340", "NOP": "#0C2340", "NYK": "#006BB6",
    "OKC": "#007AC1", "ORL": "#0077C0", "PHI": "#006BB6", "PHO": "#1D1160",
    "POR": "#E03A3E", "SAC": "#5A2D81", "SAS": "#C4CED4", "TOR": "#CE1141",
    "UTA": "#002B5C", "WAS": "#002B5C"
};


document.addEventListener('selectedTeamsChanged', function(e) {
    steam1=e.detail; 
    //console.log(steam.length)
    //console.log('Selected Teams in 123.js:', typeof e.detail);
    initiateD3Chart1();
});

window.addEventListener('load', function() {
    steam1 = [];
    initiateD3Chart1();
});
function initiateD3Chart1() {
  d3.select("#winbar-plot").selectAll("*").remove();

  const svgWidth = 900;
  const svgHeight = 300;
  const margin = {top: 30, right: 40, bottom: 80, left: 100};
  const width = svgWidth - margin.left - margin.right;
  const height = svgHeight - margin.top - margin.bottom;

  const svg = d3.select("#winbar-plot").append("svg")
      .attr("width", svgWidth)
      .attr("height", svgHeight);

  const chartGroup = svg.append("g")
      .attr("transform", `translate(${margin.left}, ${margin.top})`);
    svg.append("text")
        .attr("x", svgWidth / 2)
        .attr("y", margin.top / 2)
        .attr("text-anchor", "middle")
        .style("font-size", "20px")
        .style("font-weight", "bold")
        .style("fill", "var(--text-color)")
        .text("NBA 球隊勝率長條圖");

  d3.csv("nba_2022-23_teams.csv").then(data => {
      const hasFilter = steam1.length > 0;
      const dataset = data.map(d => ({
          team: d.Team_ab,
          teamName: d.Team || d.Team_ab,
          winRate: parseFloat(d.WIN) || 0
      }));

      const xScale = d3.scaleBand()
          .domain(dataset.map(d => d.team))
          .range([0, width])
          .padding(0.2);

      const yScale = d3.scaleLinear()
          .domain([0, d3.max(dataset, d => d.winRate) + 0.05])
          .range([height, 0]);

      const tooltip1 = d3.select("body").append("div")
        .attr("class", "tooltip1")
        .style("opacity", 0);
  
      chartGroup.append("g")
        .attr("transform", `translate(0, ${height})`)
        .call(d3.axisBottom(xScale))
        .selectAll("text")
        .style("fill", "var(--text-color)")
        .style("font-size", "11px");

    
      chartGroup.selectAll("rect")
          .data(dataset)
          .enter()
          .append("rect")
          .attr("x", d => xScale(d.team))
          .attr("y", height)
          .attr("width", xScale.bandwidth())
          .attr("height", 0)
          .attr("fill", d => teamColorMap[d.team] || "#4f81bd")
          .attr("opacity", d => hasFilter ? (steam1.includes(d.team) ? 1 : 0.25) : 0.85)
          .attr("stroke", d => hasFilter && steam1.includes(d.team) ? "var(--accent-color)" : "none")
          .attr("stroke-width", d => hasFilter && steam1.includes(d.team) ? 2 : 0)
          .transition()
          .duration(1000)
          .attr("y", d => yScale(d.winRate))
          .attr("height", d => height - yScale(d.winRate));

      chartGroup.selectAll("rect")
          .on("mouseover", function(event, d) {
              d3.select(this)
                  .transition()
                  .duration(200)
                  .attr("opacity", 1)
                  .attr("y", yScale(d.winRate) - 4)
                  .attr("height", height - yScale(d.winRate) + 4);

              tooltip1.transition()
                  .duration(200)
                  .style("opacity", .95);

              const totalGames = 82;
              const wins = Math.round(d.winRate * totalGames);
              const losses = totalGames - wins;
              tooltip1.html(`
                  <strong>${d.teamName}</strong><br/>
                  勝率：${(d.winRate * 100).toFixed(1)}%<br/>
                  勝場：${wins} 場｜敗場：${losses} 場
              `)
                  .style("left", (event.pageX + 10) + "px")
                  .style("top", (event.pageY - 28) + "px");
          })
          .on("mouseout", function(d) {
              d3.select(this)
                  .transition()
                  .duration(200)
                  .attr("opacity", d => hasFilter ? (steam1.includes(d.team) ? 1 : 0.25) : 0.85)
                  .attr("y", d => yScale(d.winRate))
                  .attr("height", d => height - yScale(d.winRate));
              tooltip1.transition()
                  .duration(500)
                  .style("opacity", 0);
          });

      chartGroup.append("g")
          .call(d3.axisLeft(yScale).tickFormat(d3.format(".2f")))
          .selectAll("text")
          .style("fill", "var(--text-color)")
          .style("font-size", "11px");
  });
}
