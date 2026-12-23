//
// Created by Administrator on 2026/12/22.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int maxEnvelopes(vector<vector<int>>& envelopes) {
        sort(envelopes.begin(), envelopes.end(), [](const vector<int>& a, const vector<int>& b) {
            return a[0] < b[0] || (a[0] == b[0] && a[1] > b[1]);
        });
        vector<int> f = {envelopes[0][1]};
        for (int i = 1; i < envelopes.size(); i++) {
            int r = envelopes[i][1];
            if (r > f.back()) {
                f.push_back(r);
            } else {
                auto found = lower_bound(f.begin(), f.end(), r);
                *found = envelopes[i][1];
            }
        }

        return f.size();
    }
};
int main() {
    vector<vector<int>> envelopes = {{5,4},{6,4},{6,7},{2,3}};
    Solution s;
    cout << s.maxEnvelopes(envelopes) << endl;
}