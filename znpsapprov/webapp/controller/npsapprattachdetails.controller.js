sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/library"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller,MobileLibrary) {
        "use strict";
        var that;
        return Controller.extend("znpsapprov.controller.npsapprattachdetails", {
            onInit: function () {
                that = this;
                this.getOwnerComponent().getRouter().getRoute('npsapprattachdetails').attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched:function(oEvent){
               
                sap.ui.core.BusyIndicator.show(0);
                this.ReqId = oEvent.getParameter('arguments').RequestId;
               
                var oModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(oModel, "PLocalMDL");
                this.getView().getModel("PLocalMDL").setProperty("/Name",oEvent.getParameter('arguments').Name);
                this.getView().getModel("PLocalMDL").setProperty("/Pernr",oEvent.getParameter('arguments').Pernr);
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");
                var oFilter = new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.EQ, this.ReqId);
                sap.ui.core.BusyIndicator.show(true);
               var mParameters ={};
               mParameters.filters = [oFilter];
               mParameters.success =function(oData,response){
                    sap.ui.core.BusyIndicator.hide();
                    this.getView().getModel("AttachModel").setProperty("/", oData.results);
  
               }.bind(this),
               mParameters.error = function(err){ 
                   sap.m.MessageToast.show(JSON.parse(error.responseText).error.message.value);
               }
               this.getView().getModel().read("/AttachmentSet",mParameters);


                 
            },
          
        
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
            },
           
          
          
            onPressCancel:function(){
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("RouteView1", {
                 
             });
            }
        });
    });
