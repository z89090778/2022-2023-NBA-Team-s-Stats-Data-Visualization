# 2022-2023 NBA 球隊數據視覺化儀表板 (NBA Team's Stats Data Visualization)

這是一個使用 D3.js 建立的互動式網頁儀表板，旨在視覺化 2022-2023 NBA 賽季的球隊與球員數據。使用者可以透過此儀表板探索球員的薪資與表現、比較不同球隊的統計數據，並深入分析單一球隊的球員組成。

This is an interactive web dashboard built with D3.js to visualize NBA team and player data from the 2022-2023 season. Users can explore player salaries vs. performance, compare team statistics, and conduct in-depth analysis of individual teams.


---

## 功能特色 (Features)

-   **互動式散點圖 (Interactive Scatter Plot):**
    -   視覺化球員的薪資與其場上綜合表現（BPM\*Minutes）。
    -   可點擊球員圓點以進行多重選擇，並在下方圖表中進行詳細比較。
-   **球隊地圖篩選 (Team Map Filtering):**
    -   在地圖上點擊任一球隊的地理標記，即可在散點圖中篩選出該隊的所有球員。
    -   支援多球隊選擇。
-   **球隊數據雷達圖 (Team Stats Radar Chart):**
    -   根據所選球隊，動態生成雷達圖，比較球隊在得分、籃板、助攻、抄截、阻攻和失誤等方面的相對強弱。
-   **勝率長條圖 (Win Rate Bar Chart):**
    -   顯示所選球隊的賽季勝率，並提供升序、降序和預設排序功能。
-   **球員比較模組 (Player Comparison Module):**
    -   在散點圖中選擇球員後，此模組會自動生成詳細的群組長條圖和數據表格，方便比較球員的各項統計數據。
-   **球隊深入分析 (Team Deep-Dive Analysis):**
    -   當只選擇一支球隊時，會顯示該球隊的詳細統計卡片、頂尖球員列表，以及球隊整體與球員平均的數據對比圖表。
-   **專業籃球風格介面 (Professional Basketball-Themed UI):**
    -   採用深色主題，搭配清晰的字體和專業的色彩計畫，提供流暢且具沉浸感的使用者體驗。

---

## 技術棧 (Tech Stack)

-   **核心 (Core):** HTML, CSS, JavaScript
-   **視覺化函式庫 (Visualization Library):** [D3.js (v7)](https://d3js.org/)
-   **字體 (Font):** [Montserrat](https://fonts.google.com/specimen/Montserrat)

---

## 如何開始 (Getting Started)

由於瀏覽器的安全限制（CORS policies），直接在本地端開啟 `index.html` 檔案可能會導致讀取 CSV 和 JSON 數據失敗。建議使用本地伺服器來運行此專案。

Because of browser security restrictions (CORS policies), opening the `index.html` file directly from your local file system may fail to load the CSV and JSON data. It is recommended to run this project using a local server.

### 步驟 (Steps):

1.  **Clone 儲存庫 (Clone the repository):**
    ```bash
    git clone https://github.com/your-username/your-repository-name.git
    cd your-repository-name/final_project(already has dataset)
    ```

2.  **啟動本地伺服器 (Start a local server):**

    如果您有安裝 Python，可以使用以下指令：
    If you have Python installed, you can use the following command:
    
    ```bash
    # For Python 3
    python -m http.server
    ```
    
    或者，如果您有安裝 Node.js，可以安裝並使用 `live-server`：
    Alternatively, if you have Node.js, you can install and use `live-server`:

    ```bash
    npm install -g live-server
    live-server
    ```

3.  **在瀏覽器中開啟 (Open in browser):**
    
    打開您的網頁瀏覽器，並訪問 `http://localhost:8000` (或 `live-server` 提供的地址)。
    Open your web browser and navigate to `http://localhost:8000` (or the address provided by `live-server`).

---

## 使用說明 (Usage)

-   **查看所有球員:** 網頁預設顯示所有球員的薪資與表現散點圖。
-   **篩選球隊:** 在頁面下方的美國地圖上，點擊任一球隊的彩色標記，上方的散點圖將只顯示該隊的球員。再次點擊可取消選擇。
-   **比較球員:** 在散點圖上點擊任何您感興趣的球員圓點。下方會出現「球員數據比較」區塊，顯示所選球員的詳細數據圖表。
-   **查看單一球隊分析:** 當您只在地圖上選擇一支球隊時，頁面最下方會出現「球隊與球員表現分析」區塊。
-   **重置:** 點擊左上角的「重置」按鈕，可以清除所有選擇，並將所有圖表恢復到初始狀態。

---

## 數據來源 (Data Source)

本專案使用的數據來自以下檔案，這些檔案應位於 `final_project(already has dataset)` 資料夾內：

The data used in this project comes from the following files, which should be located in the `final_project(already has dataset)` folder:

-   `nba_2022-23_player_salary.csv`: 包含球員的個人統計數據和薪資。 (Contains individual player statistics and salaries.)
-   `nba_2022-23_teams.csv`: 包含球隊的綜合統計數據。 (Contains aggregated team statistics.)
-   `US-geo.json`: 用於繪製美國地圖的地理數據。 (Geographical data for drawing the U.S. map.)

