// 球隊顏色
const teamColors = {
    "ATL": "#E03A3E",  // Atlanta Hawks
    "BOS": "#007A33",  // Boston Celtics
    "BRK": "#000000",  // Brooklyn Nets
    "CHO": "#1D1160",  // Charlotte Hornets
    "CHI": "#CE1141",  // Chicago Bulls
    "CLE": "#860038",  // Cleveland Cavaliers
    "DAL": "#00538C",  // Dallas Mavericks
    "DEN": "#0E2240",  // Denver Nuggets
    "DET": "#C8102E",  // Detroit Pistons
    "GSW": "#1D428A",  // Golden State Warriors
    "HOU": "#CE1141",  // Houston Rockets
    "IND": "#002D62",  // Indiana Pacers
    "LAC": "#C8102E",  // LA Clippers
    "LAL": "#ffd700",  // Los Angeles Lakers
    "MEM": "#5D76A9",  // Memphis Grizzlies
    "MIA": "#98002E",  // Miami Heat
    "MIL": "#00471B",  // Milwaukee Bucks
    "MIN": "#0C2340",  // Minnesota Timberwolves
    "NOP": "#0C2340",  // New Orleans Pelicans
    "NYK": "#006BB6",  // New York Knicks
    "OKC": "#007AC1",  // Oklahoma City Thunder
    "ORL": "#0077C0",  // Orlando Magic
    "PHI": "#006BB6",  // Philadelphia 76ers
    "PHO": "#1D1160",  // Phoenix Suns
    "POR": "#E03A3E",  // Portland Trail Blazers
    "SAC": "#5A2D81",  // Sacramento Kings
    "SAS": "#C4CED4",  // San Antonio Spurs
    "TOR": "#CE1141",  // Toronto Raptors
    "UTA": "#002B5C",  // Utah Jazz
    "WAS": "#002B5C"   // Washington Wizards
};
// 球隊所在城市的地理坐標
const teamLocations = {
    "ATL": [-84.3880, 33.7490], // Atlanta Hawks
    "BOS": [-71.0589, 42.3601], // Boston Celtics
    "BRK": [-73.9753, 40.6827], // Brooklyn Nets
    "CHO": [-80.8431, 35.2271], // Charlotte Hornets
    "CHI": [-87.6298, 41.8781], // Chicago Bulls
    "CLE": [-81.6944, 41.4993], // Cleveland Cavaliers
    "DAL": [-96.7970, 32.7767], // Dallas Mavericks
    "DEN": [-104.9903, 39.7392], // Denver Nuggets
    "DET": [-83.0458, 42.3314], // Detroit Pistons
    "GSW": [-122.4194, 37.7749], // Golden State Warriors
    "HOU": [-95.3698, 29.7604], // Houston Rockets
    "IND": [-86.1581, 39.7684], // Indiana Pacers
    "LAC": [-118.2642, 34.0522], // LA Clippers
    "LAL": [-118.2642, 34.0522], // Los Angeles Lakers
    "MEM": [-90.0490, 35.1495], // Memphis Grizzlies
    "MIA": [-80.1918, 25.7617], // Miami Heat
    "MIL": [-87.9065, 43.0389], // Milwaukee Bucks
    "MIN": [-93.2650, 44.9778], // Minnesota Timberwolves
    "NOP": [-90.0715, 29.9511], // New Orleans Pelicans
    "NYK": [-74.9936, 40.7505], // New York Knicks
    "OKC": [-97.5164, 35.4676], // Oklahoma City Thunder
    "ORL": [-81.3792, 28.5383], // Orlando Magic
    "PHI": [-75.1652, 39.9526], // Philadelphia 76ers
    "PHO": [-112.0740, 33.4484], // Phoenix Suns
    "POR": [-122.6587, 45.5122], // Portland Trail Blazers
    "SAC": [-121.4944, 38.5816], // Sacramento Kings
    "SAS": [-98.4936, 29.4241], // San Antonio Spurs
    "TOR": [-79.3832, 43.6532], // Toronto Raptors
    "UTA": [-111.8910, 40.7608], // Utah Jazz
    "WAS": [-77.0369, 38.9072]  // Washington Wizards
};

var selectedTeams = [];//全域變數給球隊選擇用

d3.csv("nba_2022-23_player_salary.csv").then(function(data) {
    // 數據處理
    data.forEach(function(d) {
        d.totalMinutesBPM = d['Total Minutes'] * d['BPM'];
        d.salary = +d['Salary'] / 1000;
    });

    // SVG 設置
    const margin = { top: 30, right: 20, bottom: 60, left: 60 },
          width = 960 - margin.left - margin.right,
          height = 500 - margin.top - margin.bottom,
          totalHeight = 1000; // 整體 SVG 的高度

    const svg = d3.select("#scatter-plot").append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", totalHeight)
        .append("g")
        //.attr("transform", "translate(0," + (height + margin.top + margin.bottom) + ")");
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

    // 散點圖 X 軸和 Y 軸
    const x = d3.scaleLinear()
        .domain(d3.extent(data, d => d.totalMinutesBPM))
        .range([0, width]);

    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.salary)])
        .range([height, 0]);
    svg.append("text")
        .attr("x", width / 2) 
        .attr("y", 0 - margin.top / 2)  
        .attr("text-anchor", "middle")  
        .style("font-size", "20px")  
        .style("font-weight", "bold")  
        .text("NBA 2022-23 Season Player Salary and Performance"); 
    svg.append("g")
        .attr("transform", "translate(0," + height + ")")
        .call(d3.axisBottom(x));
    svg.append("text")
        .attr("transform", "translate(" + (width/2) + " ," + (height + margin.top + 20) + ")")
        .style("text-anchor", "middle")
        .text("BPM*MIN");
    svg.append("g")
        .call(d3.axisLeft(y));
    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", 0 - margin.left)
        .attr("x",0 - (height / 2))
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .text("SALARY (K)");
    // Tooltip
    const tooltip = d3.select("body").append("div")
        .attr("class", "tooltip")
        .style("opacity", 0);

    // 散點圖
    svg.selectAll(".dot")
        .data(data)
        .enter().append("circle")
        .attr("class", "dot")
        .attr("r", 5)
        .attr("cx", d => x(d.totalMinutesBPM))
        .attr("cy", d => y(d.salary))
        .style("fill", d => teamColors[d.Team])
        .on("mouseover", function(event, d) {
            tooltip.transition()
                .duration(200)
                .style("opacity", .9);
            tooltip.html(d['Player Name'] + "<br/>" + d.Team)
                .style("left", (event.pageX) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function(d) {
            tooltip.transition()
                .duration(500)
                .style("opacity", 0);
        });

    // 地圖
    d3.json("US-geo.json").then(function(usMapData) {
        var projection = d3.geoAlbersUsa()
            .translate([width / 2, height / 2])
            .scale(1000);

        var path = d3.geoPath()
            .projection(projection);

        const mapGroup = svg.append("g")
            //.attr("transform", "translate(" + margin.left + "," + margin.top + ")");
            .attr("transform", "translate(0," + 520 + ")");

        mapGroup.selectAll("path")
            .data(usMapData.features)
            .enter().append("path")
            .attr("d", path)
            .style("fill", "lightgrey");

        const mapTitleY = 1080 / 2 - margin.top;  // 地圖高度
        // svg地圖標題
        svg.append("text")
            .attr("x", width / 2)  
            .attr("y", mapTitleY)  
            .attr("text-anchor", "middle")  
            .style("font-size", "18px") 
            .style("font-weight", "bold")  
            .text("NBA Team Locations"); 

        // 球隊位置點
        mapGroup.selectAll(".team")
            .data(Object.keys(teamLocations))
            .enter().append("circle")
            .attr("class", "team")
            .attr("cx", d => projection(teamLocations[d])[0])
            .attr("cy", d => projection(teamLocations[d])[1])
            .attr("r", 7)
            .style("fill", d => teamColors[d])
            .on("mouseover", function(event, d) {
                tooltip.transition()
                    .duration(200)
                    .style("opacity", .9);
                tooltip.html(d)
                    .style("left", (event.pageX) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function(d) {
                tooltip.transition()
                    .duration(500)
                    .style("opacity", 0);
            })
            .on("click", function(event, team) {
                // 球隊是否有被選到
                const teamIndex = selectedTeams.indexOf(team);
                if (teamIndex > -1) {
                    // 如果有就刪掉
                    selectedTeams.splice(teamIndex, 1);
                } else {
                    // 沒有的話添加
                    selectedTeams.push(team);
                }
                // 更新圖表
                updateChart(selectedTeams);
            });
        });
    //用html上的按鈕一鍵顯示所有球員
    d3.select("#showAllPlayers").on("click", function() {
        selectedTeams=[];
        updateChart(["ALL PLAYERS"]);
    });
    function updateChart(selectedTeams) {
        let filteredData;

        if (selectedTeams.length === 0 || selectedTeams.includes("ALL PLAYERS")) {
            //沒選中任何球隊
            filteredData = data;
        } else {
            // 保留數據
            filteredData = data.filter(d => selectedTeams.includes(d.Team));
        }
        //監聽
        var event = new CustomEvent('selectedTeamsChanged', { detail: selectedTeams });
        document.dispatchEvent(event);//可能要山
        //console.log(filteredData); 
        
        const dots = svg.selectAll(".dot")
            .data(filteredData, d => d['Player Name']);

        dots.exit().remove();

        // 更新現有的點
        dots.attr("cx", d => x(d.totalMinutesBPM))
            .attr("cy", d => y(d.salary));

        // 添加新的點
        dots.enter().append("circle")
            .attr("class", "dot")
            .attr("r", 5)
            .attr("cx", d => x(d.totalMinutesBPM))
            .attr("cy", d => y(d.salary))
            .style("fill", d => teamColors[d.Team])
            .merge(dots) // 合併新舊點
            .on("mouseover", function(event, d) {
                tooltip.transition()
                    .duration(200)
                    .style("opacity", .9);
                tooltip.html(d['Player Name'] + "<br/>" + d.Team)
                    .style("left", (event.pageX) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function(d) {
                tooltip.transition()
                    .duration(500)
                    .style("opacity", 0);
            });
        }
});