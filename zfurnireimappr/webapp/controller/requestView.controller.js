sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/ui/unified/FileUploaderParameter",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/core/routing/History"
  ],

  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel, Filter, FilterOperator, MessageBox, MessageToast, UploadCollectionParameter, FileUploaderParameter, Dialog, Label, Text, TextArea, Button, MobileLibrary, History) {
    "use strict";
    var that,
      oTabModel,
      ReqText,
      sPernr,
      sOtherPernr,
      Title,
      sReqid,
      oSpouseDetails,
      oCategoryModel,
      oHListModel,
      FileContent,
      vCStatus,
      oLocalMDL,
      CYDep,
      oPayloadMDL,
      QuotationStatus;

    return Controller.extend("zfurnireimappr.controller.requestView", {
      onInit() {
        that = this;
        this.getOwnerComponent().getRouter().getRoute("requestView").attachPatternMatched(this.onObjectMatched, this);
      },
      onObjectMatched: function (oEvent) {


        ReqText = oEvent.getParameter('arguments').RequestText;
        sReqid = oEvent.getParameter('arguments').Reqid;
        sPernr = oEvent.getParameter('arguments').Pernr;

        Title = this.getView().getModel("oGlobalModel").getProperty("/Tab");

        if (sReqid === undefined) {
          sReqid = ""
          this.getView().getModel("oGlobalModel").setProperty("/Editable", true);
          this.getView().getModel("oGlobalModel").setProperty("/Editable1", true);
          this.getView().getModel("oGlobalModel").setProperty("/CheckBoxFlag", true);
          this.getView().getModel("oGlobalModel").setProperty("/Visible", true);
          this.getView().getModel("oGlobalModel").setProperty("/Submit", true);
          this.getView().getModel("oGlobalModel").setProperty("/Back", true);
        }
        else {
          this.getView().getModel("oGlobalModel").setProperty("/Editable", false);
          this.getView().getModel("oGlobalModel").setProperty("/Editable1", false);
          this.getView().getModel("oGlobalModel").setProperty("/CheckBoxFlag", false);
          this.getView().getModel("oGlobalModel").setProperty("/Visible", false);
          this.getView().getModel("oGlobalModel").setProperty("/Submit", false);
          this.getView().getModel("oGlobalModel").setProperty("/Back", false);
        }


        FileContent = [];

        oTabModel = new sap.ui.model.json.JSONModel();
        that.getView().setModel(oTabModel, "oTabModel");
        oTabModel.setDefaultBindingMode("TwoWay");

        oHListModel = new sap.ui.model.json.JSONModel();
        that.getView().setModel(oHListModel, "oHListModel");
        oHListModel.setDefaultBindingMode("TwoWay");

        oSpouseDetails = new sap.ui.model.json.JSONModel();
        that.getView().setModel(oSpouseDetails, "oSpouseDetails");

        oCategoryModel = new sap.ui.model.json.JSONModel();
        that.getView().setModel(oCategoryModel, "oCategoryModel");

        oPayloadMDL = new sap.ui.model.json.JSONModel();
        that.getView().setModel(oPayloadMDL, "oPayloadMDL");

        sOtherPernr = "";

        this.getView().getModel("oGlobalModel").setProperty("/SpouseY", false);
        this._fnVisibilityReq();


        var oBackEndModel = this.getOwnerComponent().getModel();
        sap.ui.core.BusyIndicator.show(0);

        oBackEndModel.read("/ReqheaderSet(Reqid='" + sReqid + "',Pernr='" + sPernr + "',ReqType='" + ReqText + "')", {
          urlParameters: {
            "$expand": "Item,Attachment,HistItem"
          },
          success: (that._fGetReqDataSuccess),
          error: (that._fBackEndInvocationError)
        });

      },

      _fGetReqDataSuccess: function (oData) {

        sap.ui.core.BusyIndicator.hide();

        that.getView().getModel("oPayloadMDL").setData(oData);
        QuotationStatus = oPayloadMDL.oData.QuotationStatus;

        that.getView().getModel("oTabModel").setData(oData.Item.results);

        that.getView().getModel("oHListModel").setData(oData.HistItem.results);

        if (ReqText.includes('HD')) {

          oLocalMDL = new sap.ui.model.json.JSONModel();
          that.getView().setModel(oLocalMDL, "oLocalMDL");

          that.getView().getModel("oLocalMDL").setDefaultBindingMode("TwoWay");
          that.getView().getModel("oLocalMDL").setData(oData);
        }
        if ((ReqText.includes('QU')) && (QuotationStatus == "APPROVED")) {
          that.getView().getModel("oGlobalModel").setProperty("/BAttach", true);
        }

        if (oData.SpouseInBom == "Y") {
          that.getView().getModel("oGlobalModel").setProperty("/SpouseY", true);
        } else {
          that.getView().getModel("oGlobalModel").setProperty("/SpouseY", false);
        }

        CYDep = that.getView().getModel("oLocalMDL").getProperty("/CurrYearDepreciation");

        // Attachment Get Data
        if (oData.Attachment.results) {
          for (let j = 0; j < oData.Attachment.results.length; j++) {
            for (let i = 0; i < oTabModel.oData.length; i++) {
              if (oData.Attachment.results[j].Rowno == oTabModel.oData[i].Rowno) {
                if (ReqText.includes('BR') || ReqText.includes('HD')) {
                  oTabModel.oData[i].BRAttach = {};
                  oTabModel.oData[i].BRAttach.FileName = oData.Attachment.results[j].FileName;
                  oTabModel.oData[i].BRAttach.MimeType = oData.Attachment.results[j].MimeType;
                  oTabModel.oData[i].BRAttach.Value = oData.Attachment.results[j].Value;
                  oTabModel.oData[i].BRAttach.URL = oData.Attachment.results[j].URL;
                } else if ((ReqText.includes('QU'))) {
                  if (QuotationStatus == "APPROVED") {
                    if (oData.Attachment.results[j].AttachmentType == "BILL") {
                      oTabModel.oData[i].BRAttach = {};
                      oTabModel.oData[i].BRAttach.FileName = oData.Attachment.results[j].FileName;
                      oTabModel.oData[i].BRAttach.MimeType = oData.Attachment.results[j].MimeType;
                      oTabModel.oData[i].BRAttach.Value = oData.Attachment.results[j].Value;
                      oTabModel.oData[i].BRAttach.URL = oData.Attachment.results[j].URL;
                    }
                    if (oData.Attachment.results[j].AttachmentType == "QUOTATION") {
                      oTabModel.oData[i].Attach = {};
                      oTabModel.oData[i].Attach.FileName = oData.Attachment.results[j].FileName;
                      oTabModel.oData[i].Attach.MimeType = oData.Attachment.results[j].MimeType;
                      oTabModel.oData[i].Attach.Value = oData.Attachment.results[j].Value;
                      oTabModel.oData[i].Attach.URL = oData.Attachment.results[j].URL;
                    }
                  } else {
                    oTabModel.oData[i].Attach = {};
                    oTabModel.oData[i].Attach.FileName = oData.Attachment.results[j].FileName;
                    oTabModel.oData[i].Attach.MimeType = oData.Attachment.results[j].MimeType;
                    oTabModel.oData[i].Attach.Value = oData.Attachment.results[j].Value;
                    oTabModel.oData[i].Attach.URL = oData.Attachment.results[j].URL;
                  }
                }
              }
            }
          }
        }
        oTabModel.refresh();
        oTabModel.refresh();
        // that._fnVisibilityReq();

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

      // handleSelectionChange: function (oEvent) {
      //   var SegButton = oEvent.getSource().getSelectedKey();
      //   if (SegButton === "Y") {
      //     that.getView().getModel("oGlobalModel").setProperty("/SpouseY", true);
      //   } else {
      //     that.getView().getModel("oGlobalModel").setProperty("/SpouseY", false);
      //   }
      // },

      _fnVisibilityReq: function () {

        if (ReqText.includes('BR')) {
          that.getView().getModel("oGlobalModel").setProperty("/BillReim", true);
          that.getView().getModel("oGlobalModel").setProperty("/HisBRQ", true);
          that.getView().getModel("oGlobalModel").setProperty("/NotHD", true);
          that.getView().getModel("oGlobalModel").setProperty("/HData", false);
          that.getView().getModel("oGlobalModel").setProperty("/Quotation", false);
          that.getView().getModel("oGlobalModel").setProperty("/QuotUp", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevFur", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", false);
          that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
          that.getView().getModel("oGlobalModel").setProperty("/DRVRSDec", false);
          that.getView().getModel("oGlobalModel").setProperty("/QuoDec", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevVRS", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevVRS1", false);
          that.getView().getModel("oGlobalModel").setProperty("/Common", true);
          that.getView().getModel("oGlobalModel").setProperty("/BAttach", true);
          that.getView().getModel("oGlobalModel").setProperty("/Items", true);
          that.getView().getModel("oGlobalModel").setProperty("/SLetter", false);
          that.getView().getModel("oGlobalModel").setProperty("/a1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/q1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/c1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/a2Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/q2Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/c2Recom", false);

          if (that.getView().getModel("oLocalMDL").getProperty("/CurrentApprovalLevel") === '2') {
            that.getView().getModel("oGlobalModel").setProperty("/SLetter", true);
            that.getView().getModel("oGlobalModel").setProperty("/a1Recom", true);
            that.getView().getModel("oGlobalModel").setProperty("/c1Recom", true);
          }

          if (Title.includes('UPDATE')) {
            that.getView().getModel("oGlobalModel").setProperty("/a2Recom", true);
            that.getView().getModel("oGlobalModel").setProperty("/c2Recom", true);
          }

        }
        else if (ReqText.includes('QU')) {
          // if ((ReqText.includes('QU')) && (QuotationStatus == "APPROVED")) {
          //   that.getView().getModel("oGlobalModel").setProperty("/Common", true);
          // } else {
          that.getView().getModel("oGlobalModel").setProperty("/Quotation", true);
          that.getView().getModel("oGlobalModel").setProperty("/HisBRQ", true);
          that.getView().getModel("oGlobalModel").setProperty("/NotHD", true);
          that.getView().getModel("oGlobalModel").setProperty("/HData", false);
          that.getView().getModel("oGlobalModel").setProperty("/QuotUp", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevFur", false);
          that.getView().getModel("oGlobalModel").setProperty("/DRVRSDec", false);
          that.getView().getModel("oGlobalModel").setProperty("/QuoDec", true);
          that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", false);
          that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevVRS", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevVRS1", false);
          that.getView().getModel("oGlobalModel").setProperty("/Common", true);
          that.getView().getModel("oGlobalModel").setProperty("/BAttach", false);
          that.getView().getModel("oGlobalModel").setProperty("/Items", false);
          that.getView().getModel("oGlobalModel").setProperty("/SLetter", false);
          that.getView().getModel("oGlobalModel").setProperty("/a1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/q1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/c1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/a2Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/q2Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/c2Recom", false);

          if (that.getView().getModel("oLocalMDL").getProperty("/QuotationApprovalLevel") === '2') {
            that.getView().getModel("oGlobalModel").setProperty("/SLetter", true);
            that.getView().getModel("oGlobalModel").setProperty("/q1Recom", true);
            that.getView().getModel("oGlobalModel").setProperty("/c1Recom", true);
          }

          if (Title.includes('UPDATE')) {
            that.getView().getModel("oGlobalModel").setProperty("/QuotUp", true);
            that.getView().getModel("oGlobalModel").setProperty("/q2Recom", true);
            that.getView().getModel("oGlobalModel").setProperty("/c2Recom", true);

          }
          // }
        }
        else if (ReqText.includes('DR')) {
          that.getView().getModel("oGlobalModel").setProperty("/Quotation", false);
          that.getView().getModel("oGlobalModel").setProperty("/HisBRQ", false);
          that.getView().getModel("oGlobalModel").setProperty("/QuotUp", false);
          that.getView().getModel("oGlobalModel").setProperty("/NotHD", true);
          that.getView().getModel("oGlobalModel").setProperty("/HData", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevFur", true);
          that.getView().getModel("oGlobalModel").setProperty("/DRVRSDec", true);
          that.getView().getModel("oGlobalModel").setProperty("/QuoDec", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", true);
          that.getView().getModel("oGlobalModel").setProperty("/DRVRS", true);
          that.getView().getModel("oGlobalModel").setProperty("/PrevVRS", true);
          that.getView().getModel("oGlobalModel").setProperty("/PrevVRS1", false);
          that.getView().getModel("oGlobalModel").setProperty("/Common", false);
          that.getView().getModel("oGlobalModel").setProperty("/BAttach", false);
          that.getView().getModel("oGlobalModel").setProperty("/Editable", false);
          that.getView().getModel("oGlobalModel").setProperty("/Visible", false);
          that.getView().getModel("oGlobalModel").setProperty("/Items", false);
          that.getView().getModel("oGlobalModel").setProperty("/SLetter", false);
          that.getView().getModel("oGlobalModel").setProperty("/a1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/q1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/c1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/a2Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/q2Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/c2Recom", false);

          if (that.getView().getModel("oLocalMDL").getProperty("/CurrentApprovalLevel") === '2') {
            that.getView().getModel("oGlobalModel").setProperty("/a1Recom", true);
            that.getView().getModel("oGlobalModel").setProperty("/c1Recom", true);
          }
          if (Title.includes('UPDATE')) {
            that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
            that.getView().getModel("oGlobalModel").setProperty("/a2Recom", true);
            that.getView().getModel("oGlobalModel").setProperty("/c2Recom", true);
          }
        }
        // else if (ReqText.includes('PF')) {
        //   that.getView().getModel("oGlobalModel").setProperty("/PrevFur", true);
        //   that.getView().getModel("oGlobalModel").setProperty("/HisBRQ", true);
        //   that.getView().getModel("oGlobalModel").setProperty("/NotHD", true);
        //   that.getView().getModel("oGlobalModel").setProperty("/HData", false);
        //   that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", false);
        //   that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
        //   that.getView().getModel("oGlobalModel").setProperty("/Quotation", false);
        //   that.getView().getModel("oGlobalModel").setProperty("/QuotUp", false);
        //   that.getView().getModel("oGlobalModel").setProperty("/Common", false);
        // }
        else if (ReqText.includes('VRS')) {
          that.getView().getModel("oGlobalModel").setProperty("/PrevVRS", true);
          that.getView().getModel("oGlobalModel").setProperty("/NotHD", true);
          that.getView().getModel("oGlobalModel").setProperty("/HisBRQ", false);
          that.getView().getModel("oGlobalModel").setProperty("/HData", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevVRS1", true);
          that.getView().getModel("oGlobalModel").setProperty("/Quotation", false);
          that.getView().getModel("oGlobalModel").setProperty("/DRVRSDec", true);
          that.getView().getModel("oGlobalModel").setProperty("/QuoDec", false);
          that.getView().getModel("oGlobalModel").setProperty("/QuotUp", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevFur", true);
          that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", false);
          that.getView().getModel("oGlobalModel").setProperty("/DRVRS", true);
          that.getView().getModel("oGlobalModel").setProperty("/Common", false);
          that.getView().getModel("oGlobalModel").setProperty("/BAttach", false);
          that.getView().getModel("oGlobalModel").setProperty("/Editable", false);
          that.getView().getModel("oGlobalModel").setProperty("/Visible", false);
          that.getView().getModel("oGlobalModel").setProperty("/Items", false);
          that.getView().getModel("oGlobalModel").setProperty("/SLetter", false);
          that.getView().getModel("oGlobalModel").setProperty("/a1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/q1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/c1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/a2Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/q2Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/c2Recom", false);

          if (that.getView().getModel("oLocalMDL").getProperty("/CurrentApprovalLevel") === '2') {
            that.getView().getModel("oGlobalModel").setProperty("/a1Recom", true);
            that.getView().getModel("oGlobalModel").setProperty("/c1Recom", true);
          }

          if (Title.includes('UPDATE')) {
            that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
            that.getView().getModel("oGlobalModel").setProperty("/a2Recom", true);
            that.getView().getModel("oGlobalModel").setProperty("/c2Recom", true);

          }
        }
        else if (ReqText.includes('HD')) {
          that.getView().getModel("oGlobalModel").setProperty("/HData", true);
          that.getView().getModel("oGlobalModel").setProperty("/BAttach", true);
          that.getView().getModel("oGlobalModel").setProperty("/NotHD", false);
          that.getView().getModel("oGlobalModel").setProperty("/HisBRQ", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevVRS", false);
          that.getView().getModel("oGlobalModel").setProperty("/DRVRSDec", false);
          that.getView().getModel("oGlobalModel").setProperty("/QuoDec", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevVRS1", false);
          that.getView().getModel("oGlobalModel").setProperty("/Quotation", false);
          that.getView().getModel("oGlobalModel").setProperty("/QuotUp", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevFur", false);
          that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", false);
          that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
          that.getView().getModel("oGlobalModel").setProperty("/Common", false);
          that.getView().getModel("oGlobalModel").setProperty("/Editable", false);
          that.getView().getModel("oGlobalModel").setProperty("/Visible", false);
          that.getView().getModel("oGlobalModel").setProperty("/Items", false);
          that.getView().getModel("oGlobalModel").setProperty("/SLetter", false);
          that.getView().getModel("oGlobalModel").setProperty("/a1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/q1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/c1Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/a2Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/q2Recom", false);
          that.getView().getModel("oGlobalModel").setProperty("/c2Recom", false);

        }

      },

      onChangeRoseAmt: function (oEvent) {
        var oTable = this.getView().getModel("oTabModel");
        var rowSet = oTable.getData();
        // Rose Amount Validation 
        for (let i = 0; i < oTable.oData.length; i++) {
          var Basic = Number(oTable.oData[i].BasicCost),
            Rose = Number(oTable.oData[i].RoseAmount);

          if (Rose) {
            if (Rose > Basic) {
              var msg = "Rose Amount should be less than the Basic Cost.";
              MessageBox.error(msg, {
                title: "Error"
              });
              oTable.oData[i].RoseAmount = '';
            }
          }
        }

        var totBasicAmt = 0,
          totResAmt = 0,
          totRecAmt = 0;
        if (rowSet.length > 0) {
          for (var i = 0; i < rowSet.length; i++) {
            totBasicAmt = (totBasicAmt + Number(rowSet[i].BasicCost));
            totResAmt = (totResAmt + Number(rowSet[i].RoseAmount));
            totRecAmt = (totBasicAmt - totResAmt);
          }
          if (ReqText.includes('VRS')) {
            this.getView().getModel("oLocalMDL").setProperty("/TotalBasicCost", parseFloat(totBasicAmt).toFixed(2));
            this.getView().getModel("oLocalMDL").setProperty("/TotalAmtToBeRecovered", parseFloat(totRecAmt).toFixed(2));
            this.getView().getModel("oLocalMDL").setProperty("/TotalAmtToBeRestored", parseFloat(totResAmt).toFixed(2));
          } else if (ReqText.includes('DR')) {
            this.getView().getModel("oLocalMDL").setProperty("/TotalBasicCost", parseFloat(totBasicAmt).toFixed(2));
            this.getView().getModel("oLocalMDL").setProperty("/TotalAmtToBeRestored", parseFloat(totBasicAmt).toFixed(2));
            if (totResAmt) {
              this.getView().getModel("oLocalMDL").setProperty("/CurrYearDepreciation", parseFloat(totRecAmt).toFixed(2));
            } else {
              this.getView().getModel("oLocalMDL").setProperty("/CurrYearDepreciation", parseFloat(CYDep).toFixed(2));
            }
          }
        }
        else {
          this.getView().getModel("oLocalMDL").setProperty("/TotalBasicCost", "");
          this.getView().getModel("oLocalMDL").setProperty("/TotalAmtToBeRecovered", "");
          this.getView().getModel("oLocalMDL").setProperty("/TotalAmtToBeRestored", "");
        }
        oTabModel.refresh();
      },

      //Attachment fn starts...  
      handleLinkDependentPress: function (oEvent) {
        var obj = oEvent.getSource().getBindingContext("oTabModel").getObject().Attach;
        var sServiceURL = this.getView().getModel().sServiceUrl;
        var objfile = oEvent.oSource.mProperties.text;
        var filetype = obj.FileType;
        var sSource = sServiceURL + "/AttachmentSet(Pernr='" + sPernr + "',Reqid='" + sReqid + "',FileName='" + objfile + "',Flag='')/$value";
        window.open(sSource);
      },
      handleLinkBRPress: function (oEvent) {
        var obj = oEvent.getSource().getBindingContext("oTabModel").getObject().BRAttach;
        var sServiceURL = this.getView().getModel().sServiceUrl;
        var objfile = oEvent.oSource.mProperties.text;
        var filetype = obj.FileType;
        var sSource = sServiceURL + "/AttachmentSet(Pernr='" + sPernr + "',Reqid='" + sReqid + "',FileName='" + objfile + "',Flag='')/$value";
        window.open(sSource);
      },
      //End for attachment fn. from onPressUpload() till here..

      onPressNavBack: function () {
        var oBackHistory = History.getInstance().getPreviousHash();

        if (oBackHistory !== undefined) {
          window.history.go(-1);
        } else {
          this.getOwnerComponent().getRouter().navTo("overView");
        }
      },

      //Sanction letter preview
      onPressPreview: function () {
        var opdfViewer = new sap.m.PDFViewer();
        var sServiceURL = this.getView().getModel().sServiceUrl;
        var sSource = sServiceURL + "/AttachmentSet(Pernr='" + sPernr + "',Reqid='" + sReqid + "',FileName='',Flag='S')/$value";
        opdfViewer.setSource(sSource);
        opdfViewer.setShowDownloadButton(false);
        opdfViewer.setTitle("Sanction Letter");
        opdfViewer.open();
      },

      // //Sanction letter download
      // onPressDownload: function () {
      //     var sServiceURL = this.getView().getModel().sServiceUrl;
      //     var url = sServiceURL + "/Form16pdfSet(Panno='" + Pan + "',Zyear='" + year + "',Pernr='" + Pernr + "',Type='" + Type + "',App='F')/$value";
      //     window.open(url);
      // },

      onPressSubmit: function () {
        this.getView().byId("idBtnSubmit").setEnabled(false);
        vCStatus = "SUCCESS";
        that.onPressApproveCall();
      },

      onPressCancel: function () {
        this.getOwnerComponent().getRouter().navTo("overView");
      },

      //Approve Button
      onPressApprove: function () {

        this.getView().byId("idBtnApprove").setEnabled(false);


        //Rosw amount to be mandatory for approver level 2 (01.09.2023)
        if (that.getView().getModel("oLocalMDL").getProperty("/CurrentApprovalLevel") === '2') {
          if (that.getView().getModel("oGlobalModel").getProperty("/DRVRS")) {
            for (let i = 0; i < oTabModel.oData.length; i++) {
              var Rose = Number(oTabModel.oData[i].RoseAmount);

              if (!Rose) {
                var sMessage = "Please enter the ROSW Amount.";
                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                  .length;
                sap.m.MessageBox.error(sMessage, {
                  styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
                this.getView().byId("idBtnApprove").setEnabled(true);
                return;
              }
            }
          }
        }


        var self = this;
        var oView = self.getView();
        var oDialog = new Dialog({
          title: 'Approve Furniture Reimbursement',
          type: 'Message',
          content: [
            new Label({
              text: 'Approve Remarks',
              labelFor: 'approveDialogTextarea'
            }),
            new TextArea('approveDialogTextarea', {
              width: '100%',
              placeholder: 'Add note',
              maxLength: 250,
              showExceededText: true
            })
          ],
          beginButton: new Button({
            type: MobileLibrary.ButtonType.Accept,
            text: 'Approve',
            press: function () {
              self._sAprComments = sap.ui.getCore().byId('approveDialogTextarea').getValue();

              if (self._sAprComments.trim() === "") {
                sap.ui.getCore().byId('approveDialogTextarea').setValueState("Error");
              } else {
                sap.ui.getCore().byId('approveDialogTextarea').setValueState("None");
                oDialog.close();
                self.onPressApproveCall(self._sAprComments);
              }
            }
          }),
          endButton: new Button({
            text: 'Cancel',
            press: function () {
              oDialog.close();
              that.getView().byId("idBtnApprove").setEnabled(true);
            }
          }),
          afterClose: function () {
            oDialog.destroy();
          }
        });

        oDialog.open();
      },

      onPressApproveCall: function (approvetxt) {

        sap.ui.core.BusyIndicator.show(0);

        // Payload 
        var oPayload = {};

        //  Header Data
        // oPayload.Reqid = sReqid;
        // oPayload.Pernr = sPernr;
        // oPayload.ReqType = ReqText;
        // oPayload.Name = this.getView().getModel("oLocalMDL").getProperty("/Name");
        // oPayload.CadreName = this.getView().getModel("oLocalMDL").getProperty("/CadreName");
        // oPayload.ZoneName = this.getView().getModel("oLocalMDL").getProperty("/ZoneName");
        // oPayload.BranchName = this.getView().getModel("oLocalMDL").getProperty("/BranchName");
        // oPayload.CurrentAttempts = this.getView().getModel("oLocalMDL").getProperty("/CurrentAttempts");
        // oPayload.EligibleAmount = this.getView().getModel("oLocalMDL").getProperty("/EligibleAmount");
        // oPayload.AvailedAmount = this.getView().getModel("oLocalMDL").getProperty("/AvailedAmount");
        // oPayload.AvailableBalance = this.getView().getModel("oLocalMDL").getProperty("/AvailableBalance");
        // oPayload.DateOfJoin = this.getView().getModel("oLocalMDL").getProperty("/DateOfJoin");
        // oPayload.DateOfConfirm = this.getView().getModel("oLocalMDL").getProperty("/DateOfConfirm");
        // oPayload.DateOfSuperann = this.getView().getModel("oLocalMDL").getProperty("/DateOfSuperann");
        // oPayload.DateOfPromotion = this.getView().getModel("oLocalMDL").getProperty("/DateOfPromotion");
        // oPayload.PresentPosting = this.getView().getModel("oLocalMDL").getProperty("/PresentPosting");
        // oPayload.Basic = this.getView().getModel("oLocalMDL").getProperty("/Basic");
        // oPayload.CircularNo = this.getView().getModel("oLocalMDL").getProperty("/CircularNo");
        // oPayload.CircularDate = this.getView().getModel("oLocalMDL").getProperty("/CircularDate");
        // oPayload.PlaceOfResd = this.getView().getModel("oLocalMDL").getProperty("/PlaceOfResd");
        // oPayload.StatusOfResd = this.getView().getModel("oLocalMDL").getProperty("/StatusOfResd");
        // oPayload.Emailid = this.getView().getModel("oLocalMDL").getProperty("/Emailid");
        // oPayload.SpousePlacePosting = this.getView().getModel("oLocalMDL").getProperty("/SpousePlacePosting");
        // oPayload.SpouseInBom = this.getView().getModel("oLocalMDL").getProperty("/SpouseInBom");
        // oPayload.TotalBasicCost = this.getView().getModel("oLocalMDL").getProperty("/TotalBasicCost");
        // oPayload.TotalGst = this.getView().getModel("oLocalMDL").getProperty("/TotalGst");
        // oPayload.TotalCost = this.getView().getModel("oLocalMDL").getProperty("/TotalCost");
        // oPayload.SpousePernr = this.getView().getModel("oLocalMDL").getProperty("/SpousePernr");
        // oPayload.SpouseName = this.getView().getModel("oLocalMDL").getProperty("/SpouseName");
        // oPayload.AccountNo = this.getView().getModel("oLocalMDL").getProperty("/AccountNo");
        if (vCStatus === "SUCCESS") {
          vCStatus = "SUCCESS";
        } else {
          vCStatus = "APPROVE";
        }

        // oPayload = oPayloadMDL.oData;

        oPayload = that.getView().getModel("oLocalMDL").getData();

        oPayload.Item = oTabModel.oData;

        oPayload.ClaimStatus = vCStatus;

        if (oPayload.CurrentApprovalLevel === '2') {
          oPayload.Approver2Comments = approvetxt;
        } else {
          oPayload.Approver1Comments = approvetxt;
        }

        // Table data
        for (let i = 0; i < oTabModel.oData.length; i++) {
          delete oTabModel.oData[i].Attach;
          delete oTabModel.oData[i].BRAttach;
        }

        var oBackEndModel = that.getOwnerComponent().getModel();
        oBackEndModel.setUseBatch(false);
        sap.ui.core.BusyIndicator.show(0);

        oBackEndModel.create(
          "/ReqheaderSet()", oPayload, {
          success: jQuery.proxy(this._fupdateApprSuccess, this),
          error: jQuery.proxy(this._fBackEndInvocationError1, this)
        });
      },

      // Submit Call Success
      _fupdateApprSuccess: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        if (response.statusCode == "201") {
          sap.m.MessageBox.success("Request has been Approved", {
            title: "Success",
            actions: [sap.m.MessageBox.Action.OK],
            emphasizedAction: sap.m.MessageBox.Action.OK,
            onClose: function (oAction) {
              if (oAction === "OK") {
                that.getOwnerComponent().getRouter().navTo("overView");

              }
            }
          });
        } else {
          var sMsg = "Error occured at backend: unable to update";
          sap.m.MessageBox.error(sMsg, {
            title: "Error"
          });
        }
      },


      //Reject Button
      onPressReject: function () {

        this.getView().byId("idBtnReject").setEnabled(false);

        var self = this;
        var oView = self.getView();
        var oDialog = new Dialog({
          title: 'Reject Furniture Reimbursement',
          type: 'Message',
          content: [
            new Label({
              text: 'Reject Remarks',
              labelFor: 'rejectDialogTextarea'
            }),
            new TextArea('rejectDialogTextarea', {
              width: '100%',
              placeholder: 'Add note',
              maxLength: 250,
              showExceededText: true
            })
          ],
          beginButton: new Button({
            type: MobileLibrary.ButtonType.Reject,
            text: 'Reject',
            press: function () {
              self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

              if (self._sAprComments.trim() === "") {
                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
              } else {
                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                oDialog.close();
                self.onPressRejectCall(self._sAprComments);
              }
            }
          }),
          endButton: new Button({
            text: 'Cancel',
            press: function () {
              oDialog.close();
              that.getView().byId("idBtnReject").setEnabled(true);
            }
          }),
          afterClose: function () {
            oDialog.destroy();
          }
        });

        oDialog.open();
      },

      onPressRejectCall: function (rejecttxt) {
        sap.ui.core.BusyIndicator.show(0);

        var oPayload = {};

        //  Header Data
        // oPayload.Reqid = sReqid;
        // oPayload.Pernr = sPernr;
        // oPayload.ReqType = ReqText;
        // oPayload.Name = this.getView().getModel("oLocalMDL").getProperty("/Name");
        // oPayload.CadreName = this.getView().getModel("oLocalMDL").getProperty("/CadreName");
        // oPayload.ZoneName = this.getView().getModel("oLocalMDL").getProperty("/ZoneName");
        // oPayload.BranchName = this.getView().getModel("oLocalMDL").getProperty("/BranchName");
        // oPayload.CurrentAttempts = this.getView().getModel("oLocalMDL").getProperty("/CurrentAttempts");
        // oPayload.EligibleAmount = this.getView().getModel("oLocalMDL").getProperty("/EligibleAmount");
        // oPayload.AvailedAmount = this.getView().getModel("oLocalMDL").getProperty("/AvailedAmount");
        // oPayload.AvailableBalance = this.getView().getModel("oLocalMDL").getProperty("/AvailableBalance");
        // oPayload.DateOfJoin = this.getView().getModel("oLocalMDL").getProperty("/DateOfJoin");
        // oPayload.DateOfConfirm = this.getView().getModel("oLocalMDL").getProperty("/DateOfConfirm");
        // oPayload.DateOfSuperann = this.getView().getModel("oLocalMDL").getProperty("/DateOfSuperann");
        // oPayload.DateOfPromotion = this.getView().getModel("oLocalMDL").getProperty("/DateOfPromotion");
        // oPayload.PresentPosting = this.getView().getModel("oLocalMDL").getProperty("/PresentPosting");
        // oPayload.Basic = this.getView().getModel("oLocalMDL").getProperty("/Basic");
        // oPayload.CircularNo = this.getView().getModel("oLocalMDL").getProperty("/CircularNo");
        // oPayload.CircularDate = this.getView().getModel("oLocalMDL").getProperty("/CircularDate");
        // oPayload.PlaceOfResd = this.getView().getModel("oLocalMDL").getProperty("/PlaceOfResd");
        // oPayload.StatusOfResd = this.getView().getModel("oLocalMDL").getProperty("/StatusOfResd");
        // oPayload.Emailid = this.getView().getModel("oLocalMDL").getProperty("/Emailid");
        // oPayload.SpousePlacePosting = this.getView().getModel("oLocalMDL").getProperty("/SpousePlacePosting");
        // oPayload.SpouseInBom = this.getView().getModel("oLocalMDL").getProperty("/SpouseInBom");
        // oPayload.TotalBasicCost = this.getView().getModel("oLocalMDL").getProperty("/TotalBasicCost");
        // oPayload.TotalGst = this.getView().getModel("oLocalMDL").getProperty("/TotalGst");
        // oPayload.TotalCost = this.getView().getModel("oLocalMDL").getProperty("/TotalCost");
        // oPayload.SpousePernr = this.getView().getModel("oLocalMDL").getProperty("/SpousePernr");
        // oPayload.SpouseName = this.getView().getModel("oLocalMDL").getProperty("/SpouseName");

        oPayload = oPayloadMDL.oData;

        oPayload.ClaimStatus = "REJECT";

        if (oPayload.CurrentApprovalLevel === '2') {
          oPayload.Approver2Comments = rejecttxt;
        } else {
          oPayload.Approver1Comments = rejecttxt;
        }
        // oPayload.RejectionReason = rejecttxt;

        // Table data
        for (let i = 0; i < oTabModel.oData.length; i++) {
          delete oTabModel.oData[i].Attach;
          delete oTabModel.oData[i].BRAttach;
        }

        var oBackEndModel = that.getOwnerComponent().getModel();
        oBackEndModel.setUseBatch(false);
        sap.ui.core.BusyIndicator.show(0);

        oBackEndModel.create(
          "/ReqheaderSet()", oPayload, {
          success: jQuery.proxy(this._fupdateRejSuccess, this),
          error: jQuery.proxy(this._fBackEndInvocationError1, this)
        });
      },

      _fupdateRejSuccess: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        sap.m.MessageBox.success("Request has been Rejected", {
          title: "Information",
          actions: [MessageBox.Action.OK],
          emphasizedAction: sap.m.MessageBox.Action.OK,
          onClose: function (oAction) {
            if (oAction === "OK") {
              that.getOwnerComponent().getRouter().navTo("overView");
            }
          }
        });
      },

      _fBackEndInvocationError1: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().byId("idBtnApprove").setEnabled(true);
        that.getView().byId("idBtnReject").setEnabled(true);
        that.getView().byId("idBtnSubmit").setEnabled(true);
        sap.m.MessageToast.show("Error");
        var sMsg;
        try {

          if (JSON.parse(oData.responseText)) {
            // sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
            sMsg = JSON.parse(oData.responseText).error.message.value;
          } else {
            sMsg = oData.responseText;
          }
        } catch (error) {
          sMsg = oData.responseText;
        }

        sap.m.MessageBox.error(sMsg, {
          title: "Error",
          actions: [MessageBox.Action.OK],
          emphasizedAction: sap.m.MessageBox.Action.OK,
          onClose: function (oAction) {
            if (oAction === "OK") {
              that.getOwnerComponent().getRouter().navTo("RouteView1");
            }
          }
        });
      }

    });
  });