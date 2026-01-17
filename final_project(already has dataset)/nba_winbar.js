let steam1=[]


document.addEventListener('selectedTeamsChanged', function(e) {
    steam1=e.detail; 
    //console.log(steam.length)
    //console.log('Selected Teams in 123.js:', typeof e.detail);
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
        .text("NBA Teams WIN/LOSS% Bar Chart");

  d3.csv("nba_2022-23_teams.csv").then(data => {
      const filteredData = data.filter(d => steam1.includes(d.Team_ab));

      const dataset = filteredData.map(d => ({
          team: d.Team_ab,
          points: +d.WIN
      }));


      const xScale = d3.scaleBand()
          .domain(dataset.map(d => d.team))
          .range([0, width])
          .padding(0.2);


      const yScale = d3.scaleLinear()
          .domain([0, d3.max(dataset, d => d.points)+0.1])
          .range([height, 0]);

const tooltip1 = d3.select("body").append("div")
        .attr("class", "tooltip1")
        .style("opacity", 0);
  
    chartGroup.append("g")
        .attr("transform", `translate(0, ${height})`)
        .call(d3.axisBottom(xScale))

    
chartGroup.selectAll("rect")
    .data(dataset)
    .enter()
    .append("rect")
    .attr("x", d => xScale(d.team))
    .attr("y", height)
    .attr("width", xScale.bandwidth())
    .attr("height", 0)
    .attr("fill", "lightblue")
    .transition() // 創建動畫
    .duration(1000) // 動畫持續時間為1000毫秒
    .attr("y", d => yScale(d.points))
    .attr("height", d => height - yScale(d.points))

chartGroup.selectAll("rect")
    .on("mouseover", function(event, d) {
        tooltip1.transition()
            .duration(200)
            .style("opacity", .9);
        tooltip1.html(`Team: ${d.team}<br>Win Rate: ${d.points}`)
            .style("left", (event.pageX) + "px")
            .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", function(d) {
        tooltip1.transition()
            .duration(500)
            .style("opacity", 0);
    });
      chartGroup.append("g")
          .attr("transform", `translate(0, ${height})`)
          .call(d3.axisBottom(xScale));
            
      chartGroup.append("g")
          .call(d3.axisLeft(yScale));     
  });
}
