sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator",
  "sap/m/MessageBox",
  "zmdmcell/model/formatter",
  "sap/ui/core/util/Export",
  "sap/ui/core/util/ExportTypeCSV",
],

  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel, Filter, FilterOperator, MessageBox, formatter, Export, ExportTypeCSV) {
    "use strict";
    var that, oListModel, oExportModel;
    return Controller.extend("zmdmcell.controller.CIF.cifOverview", {
      onInit: function () {
        that = this;
        this.getOwnerComponent().getRouter().getRoute("cifOverview").attachPatternMatched(this.onObjectMatched, this);
      },
      onObjectMatched: function () {

        oListModel = new JSONModel([]);
        that.getView().setModel(oListModel, "oListModel");

        oExportModel = new sap.ui.model.json.JSONModel([]);
        that.getView().setModel(oExportModel, "oExportModel");

        // if (sap.ushell.services) {
        //   var semObjId = sap.ushell.services.AppConfiguration.getCurrentApplication().sFixedShellHash;
        // }
        // else {
        //   var semObjId = "cd";
        // }

        // if (semObjId == "#masterdmcellRCIF-display") {
        //   // this.getView().byId("idCreateCase").setVisible(false);
        //   // this.getView().getModel("oGlobalModel").setProperty("/title", "Review of Common Information Form for Disciplinary Action");
        // // } else {
        this.getView().byId("idCreateCase").setVisible(true);
        this.getView().getModel("oGlobalModel").setProperty("/title", "Common Information Form for Disciplinary Action");
        // }

        sap.ui.core.BusyIndicator.show(0);
        that.getView().getModel("CIF").read("/Case_status_valuesSet", {
          success: (that._fGetCasestatusListSuccess),
          error: (that._fBackEndInvocationError)
        });

        // that.getView().byId('idsmarttable').rebindTable();
      },
      handleFullScreen: function () {
        var sLayout = "MidColumnFullScreen";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        this.getView().byId("idFull").setVisible(false);
        this.getView().byId("idExitFull").setVisible(true);
      },

      handleExitFullScreen: function () {
        var sLayout = "TwoColumnsMidExpanded";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        this.getView().byId("idFull").setVisible(true);
        this.getView().byId("idExitFull").setVisible(false);
      },
      handleSearch: function (oEvent) {
        sap.ui.core.BusyIndicator.show(0);
        var aFilter = [];
        var sQuery = oEvent.getParameter("query");

        if (sQuery) {
          aFilter.push(new Filter("CaseId", FilterOperator.Contains, sQuery));
        }
        that.getCaseList(aFilter);
      },

      handleSearchPernr: function (oEvent) {
        sap.ui.core.BusyIndicator.show(0);
        var aFilter = [];
        var sQuery = oEvent.getParameter("query");

        if (sQuery) {
          aFilter.push(new Filter("Pernr", FilterOperator.EQ, sQuery));
        }
        that.getCaseList(aFilter);
      },

      handleSearchStatus: function (oEvent) {
        sap.ui.core.BusyIndicator.show(0);
        var aFilter = [];
        // var sQuery = oEvent.getParameter("query");
        var sQuery = this.getView().byId("idSearchStatus").getSelectedKeys();
        if (sQuery.length > 0) {
          for (let i = 0; i < sQuery.length; i++) {

            aFilter.push(new Filter("CaseStatus", FilterOperator.Contains, sQuery[i]));

          }
        }
        // if (sQuery) {
        //     aFilter.push(new Filter("CaseStatus", FilterOperator.Contains, sQuery));
        // }
        that.getCaseList(aFilter);
      },

      //Main Search Bars Function
      handleSearchMonthYear: function () {

        // build filter array

        var oFilter = [], aFilter1 = [];
        var month = this.getView().byId("monthYearId").getValue();

        var monthTo = this.getView().byId("monthYearId1").getValue();

        var daysInMonthTo = new Date(monthTo.split("-")[1], monthTo.split("-")[0], 0).getDate();

        var strdateH = new Date("'" + month.split("-")[0] + "-01-" + month.split("-")[1] + "'");
        strdateH.setDate(strdateH.getDate())

        var endDateH = new Date("'" + monthTo.split("-")[0] + "-" + daysInMonthTo + "-" + monthTo.split("-")[1] + "'");
        endDateH.setDate(endDateH.getDate() + 1);


        if (strdateH != "" || endDateH != "") {
          oFilter.push(new Filter("CaseCreationDate", FilterOperator.BT, strdateH, endDateH));
        }

        // filter binding
        var oList = this.getView().byId("idtable");
        var oBinding = oList.getBinding("rows");
        if (oFilter.length > 0) {
          oBinding.filter(oFilter, false);
        } else {
          oBinding.filter(aFilter1);
        }

      },

      _fGetCasestatusListSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        var oCaseListModel = new sap.ui.model.json.JSONModel(oData.results);
        that.getView().setModel(oCaseListModel, "oCaseListModel");
        that.getCaseList();
      },

      getCaseList: function (aFilter) {
        sap.ui.core.BusyIndicator.show(0);
        that.getView().getModel("CIF").read("/CaseIdSrchSet", {
          filters: aFilter,
          success: (that._fGetCaseListSuccess),
          error: (that._fBackEndInvocationError)
        });
      },

      _fGetCaseListSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();

        that.getView().getModel("oListModel").setData(oData.results);

        let oExportData = structuredClone(oData.results); //Defining the data without object reference....
        that.getView().getModel("oExportModel").setData(oExportData);

        oExportData = oExportData.map(data => {
          data.CaseCreationDate = that.conversionDate(data.CaseCreationDate);
          return data;
        });

      },

      onDisplayCase: function (oEvent) {
        var obj = oEvent.getSource().getBindingContext("oListModel").getObject();
        var CaseId = obj.CaseId;
        that.getView().getModel("oGlobalModel").setProperty("/CaseId", CaseId);
        if (obj.CaseId !== "") {
          var index = obj.CaseId.indexOf("/");
          var caseidVal = obj.CaseId.slice(0, index) + "-" + obj.CaseId.slice(index + 1);
        }
        else {
          var caseidVal = "";
        }
        that.getOwnerComponent().getRouter().navTo("cifView", {
          CaseId: caseidVal
        });
        // that.getOwnerComponent().getRouter().navTo("cifView");
      },

      onPressExport: function () {

        var oModel = that.getView().getModel("oExportModel");
        var oExport = new Export({

          exportType: new ExportTypeCSV({
            fileExtension: "csv",
            separatorChar: ",",
            charset: "utf-8"
          }),

          models: oModel,

          rows: {
            path: "/"
          },

          // column definitions with column name and binding info for the content

          columns: [{
            name: "PF number",
            template: {
              content: "{Pernr}"
            }
          }, {
            name: "Name",
            template: {
              content: "{Name}"
            }
          }, {
            name: "Case ID",
            template: {
              content: "{CaseId}"
            }
          },
          {
            name: "Case Creation Date",
            template: {
              content: "{CaseCreationDate}"
            }
          },
          {
            name: "Case Forwarding Authority",
            template: {
              content: "{CaseFwdAuth}"
            }
          },
          {
            name: "Case Type",
            template: {
              content: "{CaseType}"
            }
          },
          {
            name: "Case Status",
            template: {
              content: "{CaseStatus}"
            }
          },
          {
            name: "Case Category",
            template: {
              content: "{CaseCat}"
            }
          }]
        });

        console.log(oExport);
        oExport.saveFile("CIF").catch(function (oError) {
          MessageBox.error("Error when downloading data. ..." + oError);
        }).then(function () {
          oExport.destroy();
        });
        //   sap.m.MessageBox.success("Downloaded Successfully. Use �Convert Text to Column Property� To convert the text to Column.")
      },

      //Error call fn
      _fBackEndInvocationError: function (oData, response) {

        sap.ui.core.BusyIndicator.hide();
        var sMsg;

        try {
          if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
            sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
          } else {
            sMsg = oData.responseText;
          }
        } catch (error) {
          sMsg = oData.responseText;
        }
        sap.m.MessageBox.error(sMsg);
      },

      onCreateForm: function () {
        that.getOwnerComponent().getRouter().navTo("cifView");
        that.getView().getModel("oGlobalModel").setProperty("/CaseId", "");
      },

      // onBeforeRebindTable: function (oEvent) {
      //     if (sap.ushell.services) {
      //         var semObjId = sap.ushell.services.AppConfiguration.getCurrentApplication().sFixedShellHash;
      //     }
      //     else {
      //         var semObjId = "cd";
      //         // var semObjId = "#DMCellRCIF-change";
      //     }
      //     // var semObjId = "cd";
      //     // var semObjId = "#DMCellRCIF-change";
      //     var RCIF_Flag;

      //     if (semObjId == "#DMCellRCIF-change") {
      //         RCIF_Flag = true;
      //     } else {
      //         RCIF_Flag = false;
      //     }
      //     var status = this.getView().byId('idcasestatus').getSelectedKey();
      //     var oBindingParams = oEvent.getParameter("bindingParams");
      //     var Filter = new sap.ui.model.Filter("RCIF_Flag", "EQ", RCIF_Flag);
      //     if (status) {
      //         var statusfilter = new sap.ui.model.Filter("CaseStatus", "EQ", status);
      //         oBindingParams.filters.push(Filter, statusfilter);
      //     } else {
      //         oBindingParams.filters.push(Filter);
      //     }
      // },

      //Date format
      conversionDate: function (exFormatDate) {
        if (exFormatDate !== undefined) {
          var inDate = new Date(exFormatDate)
          if (inDate.getFullYear() !== 1970) {

            var tdDt = new Date(inDate);

            var uDtYyyy = '';
            var year = '';
            var mth = '';
            var day = '';
            var month = '';
            var fDay = '';
            year = tdDt.getFullYear();
            mth = tdDt.getMonth();
            day = tdDt.getDate();

            if (mth < 10) {
              month = (+(mth) + 1);
              if (month < 10) {
                month = "0" + month;
              }
            } else
              month = "" + (+(mth) + 1);
            if (day < 10)
              fDay = '0' + day;
            else
              fDay = "" + day;
            uDtYyyy = fDay + "/" + month + "/" + year;

            var outDate = uDtYyyy;
            return outDate;
          }
        }
      }

    });
  });