let steam = [];

document.addEventListener('selectedTeamsChanged', function(e) {
    steam = e.detail;
    initiateD3Chart();
});

function initiateD3Chart() {
    d3.select("#radarChart").selectAll("*").remove();
    d3.csv("nba_2022-23_teams.csv").then(function(data) {
        let features = ["rTRB", "rAST", "rSTL", "rBLK", "rTOV", "rPTS"];
        let filteredData = data.filter(d => steam.includes(d['Team_ab']));


        let width = 600, height = 600;
        let svg = d3.select("#radarChart").append("svg")
            .attr("width", width)
            .attr("height", height);

        let radialScale = d3.scaleLinear()
            .domain([0, 30])
            .range([0, 250]);

        let ticks = [0 , 5, 10, 15,20,25, 30];


        svg.selectAll("circle")
            .data(ticks)
            .join("circle")
            .attr("cx", width / 2)
            .attr("cy", height / 2)
            .attr("fill", "none")
            .attr("stroke", "gray")
            .attr("r", d => radialScale(d));

        svg.selectAll(".ticklabel")
            .data(ticks)
            .join(
                enter => enter.append("text")
                    .attr("class", "ticklabel")
                    .attr("x", width / 2 + 5)
                    .attr("y", d => height / 2 - radialScale(d))
                    .text(d => d.toString())
            );

        function angleToCoordinate(angle, value){
            let x = Math.cos(angle) * radialScale(value);
            let y = Math.sin(angle) * radialScale(value);
            return {"x": width / 2 + x, "y": height / 2 - y};
        }

        let featureData = features.map((f, i) => {
            let angle = (Math.PI / 2) + (2 * Math.PI * i / features.length);
            return {
                "name": f,
                "angle": angle,
                "line_coord": angleToCoordinate(angle, 30),
                "label_coord": angleToCoordinate(angle, 32)
            };
        });
        // draw axis line
        svg.selectAll("line")
            .data(featureData)
            .join(
                enter => enter.append("line")
                    .attr("x1", width / 2)
                    .attr("y1", height / 2)
                    .attr("x2", d => d.line_coord.x)
                    .attr("y2", d => d.line_coord.y)
                    .attr("stroke","black")
            );
        // draw axis label
        svg.selectAll(".axislabel")
            .data(featureData)
            .join(
                enter => enter.append("text")
                    .attr("x", d => d.label_coord.x)
                    .attr("y", d => d.label_coord.y)
                    .text(d => d.name)
            );
        svg.append("text")
            .attr("x", width/2 )
            .attr("y", 592) 
            .attr("text-anchor", "middle")
            .attr("font-size", "22px") 
            .attr("font-weight", "bold") 
            .text("NBA Team Basic Stats Strength Radar"); 
        function angleToCoordinate(angle, value) {
            let x = Math.cos(angle) * radialScale(value);
            let y = Math.sin(angle) * radialScale(value);
            return {"x": width / 2 + x, "y": height / 2 - y};
        }

        //雷達圖路徑
        let line = d3.line()
            .x(d => d.x)
            .y(d => d.y);

        let colors = ["#E03A3E", "#007A33", "#000000", "#1D1160",  "#CE1141","#860038", "#00538C",  "#0E2240",  "#C8102E",  "#1D428A",  "#CE1141",  "#002D62","#C8102E","#ffd700", "#5D76A9","#98002E","#00471B","#0C2340","#0C2340","#006BB6","#007AC1","#0077C0","#006BB6","#1D1160","#E03A3E", "#5A2D81", "#C4CED4","#CE1141", "#002B5C", "#002B5C" ]; // 颜色数组

        function getPathCoordinates(data_point) {
            let coordinates = [];
            for (var i = 0; i < features.length; i++) {
                let ft_name = features[i];
                let angle = (Math.PI / 2) + (2 * Math.PI * i / features.length);
                coordinates.push(angleToCoordinate(angle, data_point[ft_name]));
            }
            coordinates.push(coordinates[0]); 
            return coordinates;
        }
        
        filteredData.forEach((team, index) => {
            let path = svg.append("path")
                .datum(getPathCoordinates(team))
                .attr("d", line)
                .attr("stroke-width", 3)
                .attr("stroke", colors[index % colors.length])
                .attr("fill", colors[index % colors.length])
                .attr("stroke-opacity", 1)
                .attr("opacity", 0.5);
        
            path.on("mouseover", function(event) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("opacity", 0.8);  
        
                let [x, y] = d3.pointer(event);
        
                svg.append("text")
                    .attr("class", "teamNameTooltip")
                    .attr("x", x + 5)  
                    .attr("y", y - 5)
                    .text(team.Team_ab);  // 顯示球隊縮寫
            });
            // 添加鼠標移出事件
            path.on("mouseout", function() {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("opacity", 0.5);  // 恢復原始透明度        
                d3.selectAll(".teamNameTooltip").remove(); 
            });
        });
    });
}