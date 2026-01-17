import pandas as pd

def update_team_column(csv_path):
    # 讀取 CSV 檔案至 DataFrame
    df = pd.read_csv(csv_path)

    # 更新 'Team' 欄位，只保留斜線後的部分
    df['Team'] = df['Team'].apply(lambda x: x.split('/')[-1])

    # 將更新後的 DataFrame 寫回 CSV 檔案
    df.to_csv(csv_path, index=False)

    return df.head()  # 回傳更新後的 DataFrame 前幾行以供檢查

csv_path="nba_2022-23_stats_salary.csv"
update_team_column(csv_path)
# 範例使用方式
# update_team_column('nba.csv')  # 將 'nba.csv' 替換為你的 CSV 檔案路徑
