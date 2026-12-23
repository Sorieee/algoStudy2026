//
// Created by Administrator on 2026/12/23.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int findMinArrowShots(vector<vector<int>>& points) {
        sort(points.begin(), points.end(), [](auto &p1, auto &p2)-> bool {
            return p1[1] < p2[1] || (p1[1] == p2[1] && p1[0] < p2[0]);
        });
        long long lastEnd = LONG_LONG_MIN;
        int maxCnt = 0;
        for (auto &p : points) {
            if (lastEnd < (long long) p[0]) {
                lastEnd = p[1];
                maxCnt++;
            }
        }
        return maxCnt;
    }
};
int main() {
    Solution s;
    vector<vector<int>> points = {{10,16},{2,8},{1,6},{7,12}};
    cout << s.findMinArrowShots(points) << endl;
}